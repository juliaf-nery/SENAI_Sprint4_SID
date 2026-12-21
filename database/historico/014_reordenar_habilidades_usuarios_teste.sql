-- Reordena apenas as habilidades dos 6 usuários comuns já existentes na sequência exata do DbSeeder.cs
-- Não apaga nem recria usuários; mantém descrições, senhas, e-mails, atividades e trocas intactos.
USE HabiliaDB;

DELETE FROM Habilidades WHERE UsuarioId IN (
    SELECT Id FROM Usuarios WHERE Email IN (
        'vinicius.dahora@gmail.com',
        'jonatas.argolo@gmail.com',
        'jeane@gmail.com',
        'nathalia@gmail.com',
        'caua.maia@gmail.com',
        'wendel@gmail.com'
    )
);

-- 1. Vinicius da Hora
INSERT INTO Habilidades (UsuarioId, CatalogoId, Nome, Tipo)
SELECT u.Id, c.Id, c.Nome, 'OFERECIDA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Investimentos' WHERE u.Email = 'vinicius.dahora@gmail.com'
UNION ALL SELECT u.Id, c.Id, c.Nome, 'OFERECIDA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Crédito' WHERE u.Email = 'vinicius.dahora@gmail.com'
UNION ALL SELECT u.Id, c.Id, c.Nome, 'OFERECIDA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Aposentadoria' WHERE u.Email = 'vinicius.dahora@gmail.com'
UNION ALL SELECT u.Id, c.Id, c.Nome, 'DESEJADA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Espanhol' WHERE u.Email = 'vinicius.dahora@gmail.com';

-- 2. Jonatas Argolo
INSERT INTO Habilidades (UsuarioId, CatalogoId, Nome, Tipo)
SELECT u.Id, c.Id, c.Nome, 'OFERECIDA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Python' WHERE u.Email = 'jonatas.argolo@gmail.com'
UNION ALL SELECT u.Id, c.Id, c.Nome, 'OFERECIDA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'SQL' WHERE u.Email = 'jonatas.argolo@gmail.com'
UNION ALL SELECT u.Id, c.Id, c.Nome, 'OFERECIDA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Lógica de programação' WHERE u.Email = 'jonatas.argolo@gmail.com'
UNION ALL SELECT u.Id, c.Id, c.Nome, 'DESEJADA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Prevenção de doenças transmissíveis' WHERE u.Email = 'jonatas.argolo@gmail.com'
UNION ALL SELECT u.Id, c.Id, c.Nome, 'DESEJADA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Espanhol' WHERE u.Email = 'jonatas.argolo@gmail.com';

-- 3. Jeane
INSERT INTO Habilidades (UsuarioId, CatalogoId, Nome, Tipo)
SELECT u.Id, c.Id, c.Nome, 'OFERECIDA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Inglês' WHERE u.Email = 'jeane@gmail.com'
UNION ALL SELECT u.Id, c.Id, c.Nome, 'OFERECIDA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Espanhol' WHERE u.Email = 'jeane@gmail.com'
UNION ALL SELECT u.Id, c.Id, c.Nome, 'DESEJADA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Investimentos' WHERE u.Email = 'jeane@gmail.com'
UNION ALL SELECT u.Id, c.Id, c.Nome, 'DESEJADA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Crédito' WHERE u.Email = 'jeane@gmail.com'
UNION ALL SELECT u.Id, c.Id, c.Nome, 'DESEJADA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Oratória' WHERE u.Email = 'jeane@gmail.com';

-- 4. Nathalia
INSERT INTO Habilidades (UsuarioId, CatalogoId, Nome, Tipo)
SELECT u.Id, c.Id, c.Nome, 'OFERECIDA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Primeiros socorros' WHERE u.Email = 'nathalia@gmail.com'
UNION ALL SELECT u.Id, c.Id, c.Nome, 'OFERECIDA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Prevenção de doenças transmissíveis' WHERE u.Email = 'nathalia@gmail.com'
UNION ALL SELECT u.Id, c.Id, c.Nome, 'DESEJADA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Hardware' WHERE u.Email = 'nathalia@gmail.com'
UNION ALL SELECT u.Id, c.Id, c.Nome, 'DESEJADA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Segurança digital' WHERE u.Email = 'nathalia@gmail.com'
UNION ALL SELECT u.Id, c.Id, c.Nome, 'DESEJADA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Oratória' WHERE u.Email = 'nathalia@gmail.com';

-- 5. Cauã Maia
INSERT INTO Habilidades (UsuarioId, CatalogoId, Nome, Tipo)
SELECT u.Id, c.Id, c.Nome, 'OFERECIDA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Periféricos' WHERE u.Email = 'caua.maia@gmail.com'
UNION ALL SELECT u.Id, c.Id, c.Nome, 'OFERECIDA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Hardware' WHERE u.Email = 'caua.maia@gmail.com'
UNION ALL SELECT u.Id, c.Id, c.Nome, 'OFERECIDA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Internet' WHERE u.Email = 'caua.maia@gmail.com'
UNION ALL SELECT u.Id, c.Id, c.Nome, 'OFERECIDA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Segurança digital' WHERE u.Email = 'caua.maia@gmail.com'
UNION ALL SELECT u.Id, c.Id, c.Nome, 'DESEJADA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Comunicação' WHERE u.Email = 'caua.maia@gmail.com'
UNION ALL SELECT u.Id, c.Id, c.Nome, 'DESEJADA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Inteligência emocional' WHERE u.Email = 'caua.maia@gmail.com';

-- 6. Wendel
INSERT INTO Habilidades (UsuarioId, CatalogoId, Nome, Tipo)
SELECT u.Id, c.Id, c.Nome, 'OFERECIDA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Comunicação' WHERE u.Email = 'wendel@gmail.com'
UNION ALL SELECT u.Id, c.Id, c.Nome, 'OFERECIDA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Marketing digital' WHERE u.Email = 'wendel@gmail.com'
UNION ALL SELECT u.Id, c.Id, c.Nome, 'OFERECIDA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Oratória' WHERE u.Email = 'wendel@gmail.com'
UNION ALL SELECT u.Id, c.Id, c.Nome, 'DESEJADA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Primeiros socorros' WHERE u.Email = 'wendel@gmail.com'
UNION ALL SELECT u.Id, c.Id, c.Nome, 'DESEJADA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'Lógica de programação' WHERE u.Email = 'wendel@gmail.com'
UNION ALL SELECT u.Id, c.Id, c.Nome, 'DESEJADA' FROM Usuarios u JOIN CatalogoHabilidades c ON c.Nome = 'SQL' WHERE u.Email = 'wendel@gmail.com';
