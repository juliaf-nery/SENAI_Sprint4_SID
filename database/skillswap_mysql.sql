-- DROP DATABASE HabiliaDB;
CREATE DATABASE IF NOT EXISTS HabiliaDB CHARACTER SET utf8mb4;
USE HabiliaDB;

CREATE TABLE Usuarios (
  Id BIGINT AUTO_INCREMENT PRIMARY KEY,
  Nome VARCHAR(100) NOT NULL,
  Descricao VARCHAR(500) NULL,
  Email VARCHAR(254) NOT NULL UNIQUE,
  SenhaHash VARCHAR(200) NOT NULL,
  Papel VARCHAR(20) NOT NULL,
  CriadoEm DATETIME(6) NOT NULL,
  Suspenso TINYINT(1) NOT NULL DEFAULT 0,
  MotivoSuspensao VARCHAR(300) NULL,
  SuspensoEm DATETIME(6) NULL,
  SuspensoPorAdminId BIGINT NULL,
  Foto LONGBLOB NULL,
  FotoTipo VARCHAR(50) NULL,
  Capa LONGBLOB NULL,
  CapaTipo VARCHAR(50) NULL,
  Tema VARCHAR(20) NOT NULL DEFAULT '',
  NotifEmail TINYINT(1) NOT NULL DEFAULT 1,
  NotifLembrete TINYINT(1) NOT NULL DEFAULT 1
);

CREATE TABLE Movimentacoes (
  Id BIGINT AUTO_INCREMENT PRIMARY KEY,
  UsuarioId BIGINT NOT NULL,
  Valor INT NOT NULL,
  Descricao VARCHAR(200) NOT NULL,
  Promocional TINYINT(1) NOT NULL,
  ChaveUnica VARCHAR(60) NULL,
  CriadoEm DATETIME(6) NOT NULL,
  UNIQUE (UsuarioId, ChaveUnica),
  FOREIGN KEY (UsuarioId) REFERENCES Usuarios(Id),
  CHECK (Valor <> 0)
);

CREATE TABLE Qualificacoes (
  Id BIGINT AUTO_INCREMENT PRIMARY KEY,
  UsuarioId BIGINT NOT NULL,
  Titulo LONGTEXT NOT NULL,
  Instituicao LONGTEXT NOT NULL,
  Validade DATE NULL,
  Status INT NOT NULL,
  Motivo LONGTEXT NULL,
  Arquivo LONGBLOB NULL,
  TipoArquivo LONGTEXT NULL,
  EnviadoEm DATETIME(6) NULL,
  AnalisadoEm DATETIME(6) NULL,
  AnalisadoPorAdminId BIGINT NULL,
  FOREIGN KEY (UsuarioId) REFERENCES Usuarios(Id)
);

CREATE TABLE Habilidades (
  Id BIGINT AUTO_INCREMENT PRIMARY KEY,
  UsuarioId BIGINT NOT NULL,
  Nome VARCHAR(60) NOT NULL,
  Tipo INT NOT NULL,
  CatalogoId BIGINT NULL,   -- ligação com CatalogoHabilidades (FK criada ao final, depois do catálogo)
  UNIQUE (UsuarioId, Nome, Tipo),
  FOREIGN KEY (UsuarioId) REFERENCES Usuarios(Id)
);

CREATE TABLE Atividades (
  Id BIGINT AUTO_INCREMENT PRIMARY KEY,
  UsuarioId BIGINT NOT NULL,
  Titulo VARCHAR(100) NOT NULL,
  Descricao VARCHAR(1000) NOT NULL,
  Categoria VARCHAR(60) NOT NULL,
  Modalidade INT NOT NULL,
  DuracaoHoras INT NOT NULL,
  Ativa TINYINT(1) NOT NULL,
  ImagemUrl VARCHAR(500) NULL,
  Contato VARCHAR(150) NULL,
  Atividade1 VARCHAR(200) NULL,
  Atividade2 VARCHAR(200) NULL,
  Atividade3 VARCHAR(200) NULL,
  Capa LONGBLOB NULL,
  CapaTipo VARCHAR(50) NULL,
  Visibilidade VARCHAR(20) NOT NULL DEFAULT 'PUBLICA',
  FOREIGN KEY (UsuarioId) REFERENCES Usuarios(Id),
  CHECK (DuracaoHoras BETWEEN 1 AND 8)
);

-- Regras: saldo nunca negativo e histórico permanente
DELIMITER $$
CREATE TRIGGER mov_saldo BEFORE INSERT ON Movimentacoes FOR EACH ROW
BEGIN
  DECLARE dono BIGINT;
  SELECT Id INTO dono FROM Usuarios WHERE Id = NEW.UsuarioId FOR UPDATE;
  IF (SELECT COALESCE(SUM(Valor), 0) FROM Movimentacoes WHERE UsuarioId = NEW.UsuarioId) + NEW.Valor < 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Saldo insuficiente';
  END IF;
END$$
CREATE TRIGGER mov_sem_update BEFORE UPDATE ON Movimentacoes FOR EACH ROW
  SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Histórico permanente'$$
CREATE TRIGGER mov_sem_delete BEFORE DELETE ON Movimentacoes FOR EACH ROW
  SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Histórico permanente'$$
DELIMITER ;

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

-- Catálogo de habilidades organizado por categorias (usado na seleção do cadastro).
CREATE TABLE IF NOT EXISTS Categorias (
  Id BIGINT AUTO_INCREMENT PRIMARY KEY,
  Nome VARCHAR(60) NOT NULL UNIQUE,
  NomeLegado VARCHAR(60) NULL,   -- nome da categoria no protótipo antigo (apoio à migração das atividades)
  Ordem INT NOT NULL
);

CREATE TABLE IF NOT EXISTS CatalogoHabilidades (
  Id BIGINT AUTO_INCREMENT PRIMARY KEY,
  CategoriaId BIGINT NOT NULL,
  Nome VARCHAR(60) NOT NULL UNIQUE,   -- único no catálogo inteiro: evita duplicações (ignora maiúsculas e acentos)
  Ativa TINYINT(1) NOT NULL DEFAULT 1,
  FOREIGN KEY (CategoriaId) REFERENCES Categorias(Id)
);

INSERT IGNORE INTO Categorias (Nome, NomeLegado, Ordem) VALUES
  ('Tecnologia e Programação', 'Tecnologia', 1),
  ('Design e Artes Visuais', 'Design', 2),
  ('Idiomas', 'Idiomas', 3),
  ('Música', 'Música', 4),
  ('Educação e Estudos', NULL, 5),
  ('Culinária e Gastronomia', 'Culinária', 6),
  ('Saúde e Bem-estar', 'Bem-estar', 7),
  ('Negócios e Marketing', 'Negócios', 8),
  ('Finanças', NULL, 9),
  ('Artesanato e Trabalhos Manuais', NULL, 10),
  ('Comunicação e Desenvolvimento Pessoal', NULL, 11),
  ('Fotografia e Audiovisual', NULL, 12);

INSERT IGNORE INTO CatalogoHabilidades (CategoriaId, Nome)
SELECT c.Id, v.Nome FROM Categorias c
JOIN (SELECT 'Programação em C#' AS Nome UNION ALL SELECT 'Banco de dados SQL' UNION ALL SELECT 'Excel' UNION ALL SELECT 'Python' UNION ALL SELECT 'JavaScript' UNION ALL SELECT 'HTML e CSS' UNION ALL SELECT 'Java' UNION ALL SELECT 'Git e GitHub' UNION ALL SELECT 'Lógica de programação' UNION ALL SELECT 'Desenvolvimento web' UNION ALL SELECT 'Desenvolvimento mobile' UNION ALL SELECT 'Análise de dados' UNION ALL SELECT 'Power BI' UNION ALL SELECT 'Segurança da informação' UNION ALL SELECT 'Redes de computadores' UNION ALL SELECT 'Inteligência artificial' UNION ALL SELECT 'Montagem e manutenção de computadores') v
WHERE c.Nome = 'Tecnologia e Programação';

INSERT IGNORE INTO CatalogoHabilidades (CategoriaId, Nome)
SELECT c.Id, v.Nome FROM Categorias c
JOIN (SELECT 'Figma' AS Nome UNION ALL SELECT 'Design gráfico' UNION ALL SELECT 'UX/UI Design' UNION ALL SELECT 'Identidade visual' UNION ALL SELECT 'Photoshop' UNION ALL SELECT 'Illustrator' UNION ALL SELECT 'Ilustração digital' UNION ALL SELECT 'Desenho artístico' UNION ALL SELECT 'Pintura em tela' UNION ALL SELECT 'Aquarela' UNION ALL SELECT 'Lettering' UNION ALL SELECT 'Animação 2D' UNION ALL SELECT 'Design de interiores' UNION ALL SELECT 'Storyboard') v
WHERE c.Nome = 'Design e Artes Visuais';

INSERT IGNORE INTO CatalogoHabilidades (CategoriaId, Nome)
SELECT c.Id, v.Nome FROM Categorias c
JOIN (SELECT 'Inglês' AS Nome UNION ALL SELECT 'Espanhol' UNION ALL SELECT 'Libras' UNION ALL SELECT 'Francês' UNION ALL SELECT 'Italiano' UNION ALL SELECT 'Alemão' UNION ALL SELECT 'Japonês' UNION ALL SELECT 'Mandarim' UNION ALL SELECT 'Coreano' UNION ALL SELECT 'Árabe' UNION ALL SELECT 'Conversação em inglês' UNION ALL SELECT 'Redação em inglês' UNION ALL SELECT 'Português para estrangeiros') v
WHERE c.Nome = 'Idiomas';

INSERT IGNORE INTO CatalogoHabilidades (CategoriaId, Nome)
SELECT c.Id, v.Nome FROM Categorias c
JOIN (SELECT 'Violão' AS Nome UNION ALL SELECT 'Canto' UNION ALL SELECT 'Teclado' UNION ALL SELECT 'Piano' UNION ALL SELECT 'Guitarra' UNION ALL SELECT 'Bateria' UNION ALL SELECT 'Baixo' UNION ALL SELECT 'Ukulele' UNION ALL SELECT 'Cavaquinho' UNION ALL SELECT 'Flauta' UNION ALL SELECT 'Teoria musical' UNION ALL SELECT 'Percepção musical' UNION ALL SELECT 'Composição' UNION ALL SELECT 'Produção musical') v
WHERE c.Nome = 'Música';

INSERT IGNORE INTO CatalogoHabilidades (CategoriaId, Nome)
SELECT c.Id, v.Nome FROM Categorias c
JOIN (SELECT 'Reforço escolar' AS Nome UNION ALL SELECT 'Matemática' UNION ALL SELECT 'Física' UNION ALL SELECT 'Química' UNION ALL SELECT 'Biologia' UNION ALL SELECT 'História' UNION ALL SELECT 'Geografia' UNION ALL SELECT 'Gramática da língua portuguesa' UNION ALL SELECT 'Redação' UNION ALL SELECT 'Leitura e interpretação de texto' UNION ALL SELECT 'Alfabetização' UNION ALL SELECT 'Preparação para o Enem' UNION ALL SELECT 'Preparação para concursos' UNION ALL SELECT 'Técnicas de estudo' UNION ALL SELECT 'Metodologia científica') v
WHERE c.Nome = 'Educação e Estudos';

INSERT IGNORE INTO CatalogoHabilidades (CategoriaId, Nome)
SELECT c.Id, v.Nome FROM Categorias c
JOIN (SELECT 'Confeitaria' AS Nome UNION ALL SELECT 'Cozinha vegetariana' UNION ALL SELECT 'Cozinha vegana' UNION ALL SELECT 'Panificação' UNION ALL SELECT 'Chocolateria' UNION ALL SELECT 'Culinária baiana' UNION ALL SELECT 'Cozinha italiana' UNION ALL SELECT 'Culinária japonesa' UNION ALL SELECT 'Churrasco' UNION ALL SELECT 'Barista e café' UNION ALL SELECT 'Drinks e coquetelaria' UNION ALL SELECT 'Cozinha fitness' UNION ALL SELECT 'Conservas e fermentados' UNION ALL SELECT 'Planejamento de cardápios') v
WHERE c.Nome = 'Culinária e Gastronomia';

INSERT IGNORE INTO CatalogoHabilidades (CategoriaId, Nome)
SELECT c.Id, v.Nome FROM Categorias c
JOIN (SELECT 'Yoga' AS Nome UNION ALL SELECT 'Meditação' UNION ALL SELECT 'Pilates' UNION ALL SELECT 'Alongamento' UNION ALL SELECT 'Treino funcional' UNION ALL SELECT 'Corrida' UNION ALL SELECT 'Caminhada e trilhas' UNION ALL SELECT 'Dança' UNION ALL SELECT 'Primeiros socorros' UNION ALL SELECT 'Nutrição básica' UNION ALL SELECT 'Qualidade do sono' UNION ALL SELECT 'Gestão do estresse' UNION ALL SELECT 'Respiração e relaxamento' UNION ALL SELECT 'Automassagem') v
WHERE c.Nome = 'Saúde e Bem-estar';

INSERT IGNORE INTO CatalogoHabilidades (CategoriaId, Nome)
SELECT c.Id, v.Nome FROM Categorias c
JOIN (SELECT 'Marketing digital' AS Nome UNION ALL SELECT 'Empreendedorismo' UNION ALL SELECT 'Plano de negócios' UNION ALL SELECT 'Gestão de projetos' UNION ALL SELECT 'Gestão de pequenas empresas' UNION ALL SELECT 'Vendas' UNION ALL SELECT 'Negociação' UNION ALL SELECT 'Atendimento ao cliente' UNION ALL SELECT 'Mídias sociais' UNION ALL SELECT 'SEO' UNION ALL SELECT 'Criação de conteúdo' UNION ALL SELECT 'Copywriting' UNION ALL SELECT 'Branding' UNION ALL SELECT 'E-commerce') v
WHERE c.Nome = 'Negócios e Marketing';

INSERT IGNORE INTO CatalogoHabilidades (CategoriaId, Nome)
SELECT c.Id, v.Nome FROM Categorias c
JOIN (SELECT 'Finanças pessoais' AS Nome UNION ALL SELECT 'Planejamento financeiro' UNION ALL SELECT 'Controle de gastos' UNION ALL SELECT 'Investimentos para iniciantes' UNION ALL SELECT 'Organização de dívidas' UNION ALL SELECT 'Educação financeira para famílias' UNION ALL SELECT 'Impostos e declaração de IR' UNION ALL SELECT 'Contabilidade básica' UNION ALL SELECT 'Fluxo de caixa' UNION ALL SELECT 'Precificação' UNION ALL SELECT 'Matemática financeira' UNION ALL SELECT 'Aposentadoria e previdência') v
WHERE c.Nome = 'Finanças';

INSERT IGNORE INTO CatalogoHabilidades (CategoriaId, Nome)
SELECT c.Id, v.Nome FROM Categorias c
JOIN (SELECT 'Crochê' AS Nome UNION ALL SELECT 'Tricô' UNION ALL SELECT 'Bordado' UNION ALL SELECT 'Costura' UNION ALL SELECT 'Macramê' UNION ALL SELECT 'Cerâmica' UNION ALL SELECT 'Biscuit' UNION ALL SELECT 'Velas artesanais' UNION ALL SELECT 'Sabonetes artesanais' UNION ALL SELECT 'Customização de roupas' UNION ALL SELECT 'Papelaria criativa' UNION ALL SELECT 'Encadernação' UNION ALL SELECT 'Marcenaria básica' UNION ALL SELECT 'Reparos domésticos' UNION ALL SELECT 'Jardinagem') v
WHERE c.Nome = 'Artesanato e Trabalhos Manuais';

INSERT IGNORE INTO CatalogoHabilidades (CategoriaId, Nome)
SELECT c.Id, v.Nome FROM Categorias c
JOIN (SELECT 'Oratória' AS Nome UNION ALL SELECT 'Escrita criativa' UNION ALL SELECT 'Storytelling' UNION ALL SELECT 'Comunicação não violenta' UNION ALL SELECT 'Resolução de conflitos' UNION ALL SELECT 'Inteligência emocional' UNION ALL SELECT 'Gestão do tempo' UNION ALL SELECT 'Produtividade' UNION ALL SELECT 'Hábitos e rotina' UNION ALL SELECT 'Liderança' UNION ALL SELECT 'Gestão de equipes' UNION ALL SELECT 'Carreira e currículo' UNION ALL SELECT 'Entrevistas de emprego' UNION ALL SELECT 'Networking' UNION ALL SELECT 'Mentoria de carreira') v
WHERE c.Nome = 'Comunicação e Desenvolvimento Pessoal';

INSERT IGNORE INTO CatalogoHabilidades (CategoriaId, Nome)
SELECT c.Id, v.Nome FROM Categorias c
JOIN (SELECT 'Fotografia' AS Nome UNION ALL SELECT 'Edição de vídeo' UNION ALL SELECT 'Fotografia com celular' UNION ALL SELECT 'Edição de fotos' UNION ALL SELECT 'Lightroom' UNION ALL SELECT 'Fotografia de retrato' UNION ALL SELECT 'Fotografia de produtos' UNION ALL SELECT 'Iluminação para foto e vídeo' UNION ALL SELECT 'Filmagem com celular' UNION ALL SELECT 'Direção de vídeo' UNION ALL SELECT 'Roteiro audiovisual' UNION ALL SELECT 'Motion graphics' UNION ALL SELECT 'Produção de podcast' UNION ALL SELECT 'Captação de áudio' UNION ALL SELECT 'Linguagem cinematográfica') v
WHERE c.Nome = 'Fotografia e Audiovisual';

-- Habilidades dos usuários ligadas ao catálogo
ALTER TABLE Habilidades
  ADD CONSTRAINT FK_Habilidades_Catalogo FOREIGN KEY (CatalogoId) REFERENCES CatalogoHabilidades(Id);
