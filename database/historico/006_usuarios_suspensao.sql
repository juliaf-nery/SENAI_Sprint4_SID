-- Adiciona suporte à suspensão administrativa de contas sem excluir histórico
ALTER TABLE Usuarios
    ADD COLUMN Suspenso TINYINT(1) NOT NULL DEFAULT 0,
    ADD COLUMN MotivoSuspensao VARCHAR(300) NULL,
    ADD COLUMN SuspensoEm DATETIME(6) NULL,
    ADD COLUMN SuspensoPorAdminId BIGINT NULL;
