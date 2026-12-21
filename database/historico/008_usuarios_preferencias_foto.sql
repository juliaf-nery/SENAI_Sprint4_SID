-- Persiste foto de perfil, tema e preferências de notificação do usuário no servidor
ALTER TABLE Usuarios
    ADD COLUMN Foto LONGBLOB NULL,
    ADD COLUMN FotoTipo VARCHAR(50) NULL,
    ADD COLUMN Tema VARCHAR(20) NOT NULL DEFAULT '',
    ADD COLUMN NotifEmail TINYINT(1) NOT NULL DEFAULT 1,
    ADD COLUMN NotifLembrete TINYINT(1) NOT NULL DEFAULT 1;
