-- Etapas 5 a 7: trocas, avaliações. Execute depois do Habilia_mysql.sql
USE HabiliaDB;

CREATE TABLE Trocas (
  Id BIGINT AUTO_INCREMENT PRIMARY KEY,
  AtividadeId BIGINT NOT NULL,
  Titulo VARCHAR(100) NOT NULL,
  AprendizId BIGINT NOT NULL,
  ProfessorId BIGINT NOT NULL,
  Horas INT NOT NULL,
  Status VARCHAR(20) NOT NULL,
  DataHora DATETIME(6) NULL,
  ConfirmaAprendiz TINYINT(1) NOT NULL,
  ConfirmaProfessor TINYINT(1) NOT NULL,
  CriadoEm DATETIME(6) NOT NULL,
  FOREIGN KEY (AtividadeId) REFERENCES Atividades(Id),
  FOREIGN KEY (AprendizId) REFERENCES Usuarios(Id),
  FOREIGN KEY (ProfessorId) REFERENCES Usuarios(Id),
  CHECK (AprendizId <> ProfessorId),
  CHECK (Status IN ('SOLICITADA','ACEITA','RECUSADA','CANCELADA','CONCLUIDA'))
);

CREATE TABLE Avaliacoes (
  Id BIGINT AUTO_INCREMENT PRIMARY KEY,
  TrocaId BIGINT NOT NULL,
  AvaliadorId BIGINT NOT NULL,
  AvaliadoId BIGINT NOT NULL,
  Nota INT NOT NULL,
  Comentario VARCHAR(300) NULL,
  CriadoEm DATETIME(6) NOT NULL,
  UNIQUE (TrocaId, AvaliadorId),
  FOREIGN KEY (TrocaId) REFERENCES Trocas(Id),
  FOREIGN KEY (AvaliadorId) REFERENCES Usuarios(Id),
  FOREIGN KEY (AvaliadoId) REFERENCES Usuarios(Id),
  CHECK (Nota BETWEEN 1 AND 5)
);
