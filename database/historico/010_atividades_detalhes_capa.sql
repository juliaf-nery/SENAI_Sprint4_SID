-- Campos de capa, contato e 3 atividades da aula na tabela Atividades
ALTER TABLE Atividades
    ADD COLUMN Capa LONGBLOB NULL,
    ADD COLUMN CapaTipo VARCHAR(50) NULL,
    ADD COLUMN Contato VARCHAR(150) NULL,
    ADD COLUMN Atividade1 VARCHAR(200) NULL,
    ADD COLUMN Atividade2 VARCHAR(200) NULL,
    ADD COLUMN Atividade3 VARCHAR(200) NULL;
