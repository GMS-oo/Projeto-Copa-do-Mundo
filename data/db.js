const mysql = require('mysql2/promise');

const db = mysql.createPool({
    host: 'localhost',
    port: 3306,
    user: 'root',
    password: '',
    database: 'copaoficial',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

async function listarJogos() {
    const sql = `
        SELECT p.id, DATE_FORMAT(p.data_partida, '%d/%m/%Y') AS data,
               e1.nome AS time1, e1.imagem_url AS image1, e1.saiba_mais_url AS saibaMais1,
               COALESCE(CAST(p.gols_equipe1 AS CHAR), '?') AS score1,
               e2.nome AS time2, e2.imagem_url AS image2, e2.saiba_mais_url AS saibaMais2,
               COALESCE(CAST(p.gols_equipe2 AS CHAR), '?') AS score2, p.status
        FROM partidas p
        JOIN equipes e1 ON e1.id = p.equipe1_id
        JOIN equipes e2 ON e2.id = p.equipe2_id
        ORDER BY p.data_partida, p.id;`;
    const [linhas] = await db.query(sql);
    return linhas;
}

async function buscarJogoPorId(id) {
    const [linhas] = await db.query('SELECT * FROM partidas WHERE id = ?', [id]);
    return linhas[0];
}

async function criarJogo(dados) {
    const { data_partida, equipe1_id, equipe2_id, gols_equipe1, gols_equipe2, status } = dados;
    const sql = 'INSERT INTO partidas (data_partida, equipe1_id, equipe2_id, gols_equipe1, gols_equipe2, status) VALUES (?, ?, ?, ?, ?, ?)';
    const [resultado] = await db.query(sql, [data_partida, equipe1_id, equipe2_id, gols_equipe1, gols_equipe2, status]);
    return resultado.insertId;
}

async function atualizarJogo(id, dados) {
    const { data_partida, equipe1_id, equipe2_id, gols_equipe1, gols_equipe2, status } = dados;
    const sql = 'UPDATE partidas SET data_partida = ?, equipe1_id = ?, equipe2_id = ?, gols_equipe1 = ?, gols_equipe2 = ?, status = ? WHERE id = ?';
    const [resultado] = await db.query(sql, [data_partida, equipe1_id, equipe2_id, gols_equipe1, gols_equipe2, status, id]);
    return resultado.affectedRows > 0;
}

async function deletarJogo(id) {
    const [resultado] = await db.query('DELETE FROM partidas WHERE id = ?', [id]);
    return resultado.affectedRows > 0;
}

async function listarEquipes() {
    const [linhas] = await db.query('SELECT id, nome FROM equipes ORDER BY nome ASC');
    return linhas;
}

module.exports = {
    listarJogos,
    buscarJogoPorId,
    criarJogo,
    atualizarJogo,
    deletarJogo,
    listarEquipes
};