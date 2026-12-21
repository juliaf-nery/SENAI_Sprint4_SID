-- Registra o administrador responsável pela análise de cada qualificação
ALTER TABLE Qualificacoes
    ADD COLUMN AnalisadoPorAdminId BIGINT NULL;
