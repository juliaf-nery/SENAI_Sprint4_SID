-- Persiste imagem de capa do card de perfil no servidor
ALTER TABLE Usuarios
    ADD COLUMN Capa LONGBLOB NULL,
    ADD COLUMN CapaTipo VARCHAR(50) NULL;
