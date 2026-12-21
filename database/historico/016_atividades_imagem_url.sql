-- Corrige a divergência entre Models/Catalogo.cs e a tabela Atividades.
-- Execute UMA vez em bancos já existentes que ainda não possuem esta coluna.
-- NÃO execute este arquivo em uma instalação recém-criada pelo Habilia_mysql.sql atualizado.
USE HabiliaDB;

ALTER TABLE Atividades
    ADD COLUMN ImagemUrl VARCHAR(500) NULL;
