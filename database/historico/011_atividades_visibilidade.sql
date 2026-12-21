-- Visibilidade da atividade (PUBLICA ou PRIVADA)
ALTER TABLE Atividades
    ADD COLUMN Visibilidade VARCHAR(20) NOT NULL DEFAULT 'PUBLICA';
