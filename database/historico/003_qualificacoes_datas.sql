-- Painel administrativo (Visão geral): registra quando uma qualificação foi enviada e analisada.
-- Para bancos já existentes. Execute uma vez, depois dos scripts anteriores. Instalações novas
-- (Habilia_mysql.sql) já incluem as colunas. Qualificações antigas ficam sem data (NULL).
USE HabiliaDB;

ALTER TABLE Qualificacoes
  ADD COLUMN EnviadoEm DATETIME(6) NULL,
  ADD COLUMN AnalisadoEm DATETIME(6) NULL;
