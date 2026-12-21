-- Liga as habilidades dos usuários ao catálogo oficial (CatalogoHabilidades).
-- Para bancos já existentes: execute UMA vez, depois de 004_catalogo_habilidades.sql.
-- Instalações novas (Habilia_mysql.sql) já incluem a coluna.
USE HabiliaDB;

ALTER TABLE Habilidades
  ADD COLUMN CatalogoId BIGINT NULL,
  ADD CONSTRAINT FK_Habilidades_Catalogo FOREIGN KEY (CatalogoId) REFERENCES CatalogoHabilidades(Id);

-- Registros antigos: liga pelo nome quando houver correspondência no catálogo (nada é apagado)
UPDATE Habilidades h
JOIN CatalogoHabilidades c ON c.Nome = h.Nome
SET h.CatalogoId = c.Id;
