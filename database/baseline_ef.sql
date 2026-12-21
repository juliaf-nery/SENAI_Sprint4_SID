CREATE TABLE IF NOT EXISTS `__EFMigrationsHistory` (
    `MigrationId` varchar(150) CHARACTER SET utf8mb4 NOT NULL,
    `ProductVersion` varchar(32) CHARACTER SET utf8mb4 NOT NULL,
    CONSTRAINT `PK___EFMigrationsHistory` PRIMARY KEY (`MigrationId`)
) CHARACTER SET=utf8mb4;

START TRANSACTION;
DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261221014151_InitialBaseline') THEN

    ALTER DATABASE CHARACTER SET utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261221014151_InitialBaseline') THEN

    CREATE TABLE `Avaliacoes` (
        `Id` bigint NOT NULL AUTO_INCREMENT,
        `TrocaId` bigint NOT NULL,
        `AvaliadorId` bigint NOT NULL,
        `AvaliadoId` bigint NOT NULL,
        `Nota` int NOT NULL,
        `Comentario` varchar(300) CHARACTER SET utf8mb4 NULL,
        `CriadoEm` datetime(6) NOT NULL,
        CONSTRAINT `PK_Avaliacoes` PRIMARY KEY (`Id`),
        CONSTRAINT `CK_Avaliacoes_Nota` CHECK (Nota BETWEEN 1 AND 5)
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261221014151_InitialBaseline') THEN

    CREATE TABLE `Categorias` (
        `Id` bigint NOT NULL AUTO_INCREMENT,
        `Nome` varchar(60) CHARACTER SET utf8mb4 NOT NULL,
        `NomeLegado` varchar(60) CHARACTER SET utf8mb4 NULL,
        `Ordem` int NOT NULL,
        CONSTRAINT `PK_Categorias` PRIMARY KEY (`Id`)
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261221014151_InitialBaseline') THEN

    CREATE TABLE `Qualificacoes` (
        `Id` bigint NOT NULL AUTO_INCREMENT,
        `UsuarioId` bigint NOT NULL,
        `Titulo` longtext CHARACTER SET utf8mb4 NOT NULL,
        `Instituicao` longtext CHARACTER SET utf8mb4 NOT NULL,
        `Validade` date NULL,
        `Status` int NOT NULL,
        `Motivo` longtext CHARACTER SET utf8mb4 NULL,
        `Arquivo` longblob NULL,
        `TipoArquivo` longtext CHARACTER SET utf8mb4 NULL,
        `EnviadoEm` datetime(6) NULL,
        `AnalisadoEm` datetime(6) NULL,
        `AnalisadoPorAdminId` bigint NULL,
        CONSTRAINT `PK_Qualificacoes` PRIMARY KEY (`Id`)
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261221014151_InitialBaseline') THEN

    CREATE TABLE `Trocas` (
        `Id` bigint NOT NULL AUTO_INCREMENT,
        `AtividadeId` bigint NOT NULL,
        `Titulo` longtext CHARACTER SET utf8mb4 NOT NULL,
        `AprendizId` bigint NOT NULL,
        `ProfessorId` bigint NOT NULL,
        `Horas` int NOT NULL,
        `Status` varchar(20) CHARACTER SET utf8mb4 NOT NULL,
        `DataHora` datetime(6) NULL,
        `ConfirmaAprendiz` tinyint(1) NOT NULL,
        `ConfirmaProfessor` tinyint(1) NOT NULL,
        `CriadoEm` datetime(6) NOT NULL,
        CONSTRAINT `PK_Trocas` PRIMARY KEY (`Id`),
        CONSTRAINT `CK_Trocas_Aprendiz_Professor_Diferentes` CHECK (AprendizId <> ProfessorId),
        CONSTRAINT `CK_Trocas_Status` CHECK (Status IN ('SOLICITADA','ACEITA','RECUSADA','CANCELADA','CONCLUIDA'))
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261221014151_InitialBaseline') THEN

    CREATE TABLE `Usuarios` (
        `Id` bigint NOT NULL AUTO_INCREMENT,
        `Nome` varchar(100) CHARACTER SET utf8mb4 NOT NULL,
        `Descricao` varchar(500) CHARACTER SET utf8mb4 NULL,
        `Email` varchar(254) CHARACTER SET utf8mb4 NOT NULL,
        `SenhaHash` varchar(200) CHARACTER SET utf8mb4 NOT NULL,
        `Papel` varchar(20) CHARACTER SET utf8mb4 NOT NULL,
        `CriadoEm` datetime(6) NOT NULL,
        `Suspenso` tinyint(1) NOT NULL,
        `MotivoSuspensao` varchar(300) CHARACTER SET utf8mb4 NULL,
        `SuspensoEm` datetime(6) NULL,
        `SuspensoPorAdminId` bigint NULL,
        `Foto` longblob NULL,
        `FotoTipo` varchar(50) CHARACTER SET utf8mb4 NULL,
        `Capa` longblob NULL,
        `CapaTipo` varchar(50) CHARACTER SET utf8mb4 NULL,
        `Tema` varchar(20) CHARACTER SET utf8mb4 NOT NULL,
        `NotifEmail` tinyint(1) NOT NULL,
        `NotifLembrete` tinyint(1) NOT NULL,
        CONSTRAINT `PK_Usuarios` PRIMARY KEY (`Id`)
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261221014151_InitialBaseline') THEN

    CREATE TABLE `CatalogoHabilidades` (
        `Id` bigint NOT NULL AUTO_INCREMENT,
        `CategoriaId` bigint NOT NULL,
        `Nome` varchar(60) CHARACTER SET utf8mb4 NOT NULL,
        `Ativa` tinyint(1) NOT NULL,
        CONSTRAINT `PK_CatalogoHabilidades` PRIMARY KEY (`Id`),
        CONSTRAINT `FK_CatalogoHabilidades_Categorias_CategoriaId` FOREIGN KEY (`CategoriaId`) REFERENCES `Categorias` (`Id`) ON DELETE CASCADE
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261221014151_InitialBaseline') THEN

    CREATE TABLE `Atividades` (
        `Id` bigint NOT NULL AUTO_INCREMENT,
        `UsuarioId` bigint NOT NULL,
        `Titulo` varchar(100) CHARACTER SET utf8mb4 NOT NULL,
        `Descricao` varchar(1000) CHARACTER SET utf8mb4 NOT NULL,
        `Categoria` varchar(60) CHARACTER SET utf8mb4 NOT NULL,
        `Modalidade` int NOT NULL,
        `DuracaoHoras` int NOT NULL,
        `Ativa` tinyint(1) NOT NULL,
        `ImagemUrl` varchar(500) CHARACTER SET utf8mb4 NULL,
        `Contato` varchar(150) CHARACTER SET utf8mb4 NULL,
        `Atividade1` varchar(200) CHARACTER SET utf8mb4 NULL,
        `Atividade2` varchar(200) CHARACTER SET utf8mb4 NULL,
        `Atividade3` varchar(200) CHARACTER SET utf8mb4 NULL,
        `Capa` longblob NULL,
        `CapaTipo` varchar(50) CHARACTER SET utf8mb4 NULL,
        `Visibilidade` varchar(20) CHARACTER SET utf8mb4 NOT NULL DEFAULT 'PUBLICA',
        CONSTRAINT `PK_Atividades` PRIMARY KEY (`Id`),
        CONSTRAINT `CK_Atividades_DuracaoHoras` CHECK (DuracaoHoras BETWEEN 1 AND 8),
        CONSTRAINT `FK_Atividades_Usuarios_UsuarioId` FOREIGN KEY (`UsuarioId`) REFERENCES `Usuarios` (`Id`) ON DELETE CASCADE
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261221014151_InitialBaseline') THEN

    CREATE TABLE `Movimentacoes` (
        `Id` bigint NOT NULL AUTO_INCREMENT,
        `UsuarioId` bigint NOT NULL,
        `Valor` int NOT NULL,
        `Descricao` varchar(200) CHARACTER SET utf8mb4 NOT NULL,
        `Promocional` tinyint(1) NOT NULL,
        `ChaveUnica` varchar(60) CHARACTER SET utf8mb4 NULL,
        `CriadoEm` datetime(6) NOT NULL,
        CONSTRAINT `PK_Movimentacoes` PRIMARY KEY (`Id`),
        CONSTRAINT `CK_Movimentacoes_Valor_NaoZero` CHECK (Valor <> 0),
        CONSTRAINT `FK_Movimentacoes_Usuarios_UsuarioId` FOREIGN KEY (`UsuarioId`) REFERENCES `Usuarios` (`Id`) ON DELETE RESTRICT
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261221014151_InitialBaseline') THEN

    CREATE TABLE `Habilidades` (
        `Id` bigint NOT NULL AUTO_INCREMENT,
        `UsuarioId` bigint NOT NULL,
        `Nome` varchar(60) CHARACTER SET utf8mb4 NOT NULL,
        `Tipo` int NOT NULL,
        `CatalogoId` bigint NULL,
        CONSTRAINT `PK_Habilidades` PRIMARY KEY (`Id`),
        CONSTRAINT `FK_Habilidades_CatalogoHabilidades_CatalogoId` FOREIGN KEY (`CatalogoId`) REFERENCES `CatalogoHabilidades` (`Id`) ON DELETE RESTRICT,
        CONSTRAINT `FK_Habilidades_Usuarios_UsuarioId` FOREIGN KEY (`UsuarioId`) REFERENCES `Usuarios` (`Id`) ON DELETE CASCADE
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261221014151_InitialBaseline') THEN

    CREATE INDEX `IX_Atividades_UsuarioId` ON `Atividades` (`UsuarioId`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261221014151_InitialBaseline') THEN

    CREATE UNIQUE INDEX `IX_Avaliacoes_TrocaId_AvaliadorId` ON `Avaliacoes` (`TrocaId`, `AvaliadorId`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261221014151_InitialBaseline') THEN

    CREATE INDEX `IX_CatalogoHabilidades_CategoriaId` ON `CatalogoHabilidades` (`CategoriaId`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261221014151_InitialBaseline') THEN

    CREATE UNIQUE INDEX `IX_CatalogoHabilidades_Nome` ON `CatalogoHabilidades` (`Nome`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261221014151_InitialBaseline') THEN

    CREATE UNIQUE INDEX `IX_Categorias_Nome` ON `Categorias` (`Nome`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261221014151_InitialBaseline') THEN

    CREATE INDEX `IX_Habilidades_CatalogoId` ON `Habilidades` (`CatalogoId`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261221014151_InitialBaseline') THEN

    CREATE UNIQUE INDEX `IX_Habilidades_UsuarioId_Nome_Tipo` ON `Habilidades` (`UsuarioId`, `Nome`, `Tipo`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261221014151_InitialBaseline') THEN

    CREATE UNIQUE INDEX `IX_Movimentacoes_UsuarioId_ChaveUnica` ON `Movimentacoes` (`UsuarioId`, `ChaveUnica`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261221014151_InitialBaseline') THEN

    CREATE UNIQUE INDEX `IX_Usuarios_Email` ON `Usuarios` (`Email`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20261221014151_InitialBaseline') THEN

    INSERT INTO `__EFMigrationsHistory` (`MigrationId`, `ProductVersion`)
    VALUES ('20261221014151_InitialBaseline', '9.0.0');

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

COMMIT;

