require('dotenv').config(); 
const express = require('express');
const cors = require('cors');
const path = require('path');
const mysql = require('mysql2/promise');

const app = express(); 

const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const db = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

app.get('/api/jogos', async (req, res) => {
    try {
        const sql = `
            SELECT
              p.id,
              DATE_FORMAT(p.data_partida, '%d/%m/%Y') AS data,
              e1.nome AS time1,
              e1.imagem_url AS image1,
              e1.saiba_mais_url AS saibaMais1,
              COALESCE(CAST(p.gols_equipe1 AS CHAR), '?') AS score1,
              e2.nome AS time2,
              e2.imagem_url AS image2,
              e2.saiba_mais_url AS saibaMais2,
              COALESCE(CAST(p.gols_equipe2 AS CHAR), '?') AS score2,
              p.status
            FROM partidas p
            JOIN equipes e1 ON e1.id = p.equipe1_id
            JOIN equipes e2 ON e2.id = p.equipe2_id
            ORDER BY p.data_partida, p.id;
        `;
        const [jogos] = await db.query(sql);
        return res.status(200).json(jogos);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ erro: 'Erro ao listar jogos pae' });
    }
});

app.get('/api/equipes', async (req, res) => {
    try {
        const [equipes] = await db.query('SELECT id, nome FROM equipes ORDER BY nome ASC');
        return res.status(200).json(equipes);
    } catch (err) {
        return res.status(500).json({ erro: 'Erro ao buscar equipes pae' });
    }
});

app.get('/api/jogos/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const [jogo] = await db.query('SELECT * FROM partidas WHERE id = ?', [id]);
        if (jogo.length === 0) return res.status(404).json({ erro: 'Partida não encontrada pae' });
        return res.status(200).json(jogo[0]);
    } catch (err) {
        return res.status(500).json({ erro: 'Erro ao buscar partida pae' });
    }
});

app.post('/api/jogos', async (req, res) => {
    const { data_partida, equipe1_id, equipe2_id, gols_equipe1, gols_equipe2, status } = req.body;
    
    if (!data_partida || !equipe1_id || !equipe2_id || !status) {
        return res.status(400).json({ erro: 'Campos obrigatórios ausentes pae!' });
    }

    try {
        const g1 = gols_equipe1 !== "" && gols_equipe1 !== undefined ? gols_equipe1 : null;
        const g2 = gols_equipe2 !== "" && gols_equipe2 !== undefined ? gols_equipe2 : null;

        const sql = 'INSERT INTO partidas (data_partida, equipe1_id, equipe2_id, gols_equipe1, gols_equipe2, status) VALUES (?, ?, ?, ?, ?, ?)';
        const [resultado] = await db.query(sql, [data_partida, equipe1_id, equipe2_id, g1, g2, status]);
        return res.status(201).json({ id: resultado.insertId, data_partida, equipe1_id, equipe2_id, gols_equipe1: g1, gols_equipe2: g2, status });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ erro: 'Erro ao adicionar partida' });
    }
});

app.put('/api/jogos/:id', async (req, res) => {
    const { id } = req.params;
    const { data_partida, equipe1_id, equipe2_id, gols_equipe1, gols_equipe2, status } = req.body;
    try {
        const g1 = gols_equipe1 !== "" && gols_equipe1 !== undefined ? gols_equipe1 : null;
        const g2 = gols_equipe2 !== "" && gols_equipe2 !== undefined ? gols_equipe2 : null;

        const sql = 'UPDATE partidas SET data_partida = ?, equipe1_id = ?, equipe2_id = ?, gols_equipe1 = ?, gols_equipe2 = ?, status = ? WHERE id = ?';
        const [resultado] = await db.query(sql, [data_partida, equipe1_id, equipe2_id, g1, g2, status, id]);
        
        if (resultado.affectedRows === 0) return res.status(404).json({ erro: 'Partida não encontrada' });
        return res.status(200).json({ mensagem: 'Partida atualizada cachorro' });
    } catch (err) {
        return res.status(500).json({ erro: 'Erro ao atualizar partida pae' });
    } 
});

app.delete('/api/jogos/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const [resultado] = await db.query('DELETE FROM partidas WHERE id = ?', [id]);
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ erro: 'Partida não encontrada pae' });
        }
        return res.status(204).send(); 
    } catch (err) {
        return res.status(500).json({ erro: 'Deu ruim pra deletar pae' });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor rodando liso aqui pae http://localhost:${PORT}`);
    console.log(`Servidor rodando liso aqui pae http://localhost:${PORT}/api/jogos`);
});