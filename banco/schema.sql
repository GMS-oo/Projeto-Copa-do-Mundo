CREATE DATABASE IF NOT EXISTS copaoficial
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE copaoficial;

CREATE TABLE equipes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL UNIQUE,
  imagem_url VARCHAR(500) NOT NULL,
  saiba_mais_url VARCHAR(500) NULL,
  tipo ENUM('selecao', 'repescagem') NOT NULL DEFAULT 'selecao',
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE partidas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  data_partida DATE NOT NULL,
  equipe1_id INT NOT NULL,
  equipe2_id INT NOT NULL,
  gols_equipe1 TINYINT UNSIGNED NULL,
  gols_equipe2 TINYINT UNSIGNED NULL,
  status ENUM('agendada', 'encerrada', 'adiada') NOT NULL DEFAULT 'agendada',
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_partida_equipe1 FOREIGN KEY (equipe1_id) REFERENCES equipes(id),
  CONSTRAINT fk_partida_equipe2 FOREIGN KEY (equipe2_id) REFERENCES equipes(id),
  CONSTRAINT ck_equipes_diferentes CHECK (equipe1_id <> equipe2_id)
); 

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


SELECT * FROM partidas WHERE id = ?;