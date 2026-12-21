-- Sincroniza apenas as descrições dos 6 usuários comuns já existentes com o DbSeeder.cs
-- Não recria usuários, não altera senhas, nomes, e-mails nem habilidades.
USE HabiliaDB;

UPDATE Usuarios SET Descricao = 'Professor de Finanças'
 WHERE Email = 'vinicius.dahora@gmail.com';

UPDATE Usuarios SET Descricao = 'Desenvolvedor back-end interessado em saúde e idiomas.'
 WHERE Email = 'jonatas.argolo@gmail.com';

UPDATE Usuarios SET Descricao = 'Professora de idiomas e apaixonada finanças.'
 WHERE Email = 'jeane@gmail.com';

UPDATE Usuarios SET Descricao = 'Técnica de saúde querendo aprender mais sobre informática.'
 WHERE Email = 'nathalia@gmail.com';

UPDATE Usuarios SET Descricao = 'Ensino informatica básica e busco melhorar minhas habilidades de comunicação.'
 WHERE Email = 'caua.maia@gmail.com';

UPDATE Usuarios SET Descricao = 'Analista de dados e entusiasta de comunicação e programação.'
 WHERE Email = 'wendel@gmail.com';
