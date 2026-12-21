-- Novas habilidades adicionadas para os perfis atualizados no DbSeeder.cs
-- Pode ser executado mais de uma vez sem duplicar registros.
USE HabiliaDB;

INSERT IGNORE INTO CatalogoHabilidades (CategoriaId, Nome)
SELECT c.Id, v.Nome FROM Categorias c
JOIN (
    SELECT 'Investimentos' AS Nome
    UNION ALL SELECT 'Crédito'
    UNION ALL SELECT 'Aposentadoria'
) v
WHERE c.Nome = 'Finanças';

INSERT IGNORE INTO CatalogoHabilidades (CategoriaId, Nome)
SELECT c.Id, v.Nome FROM Categorias c
JOIN (
    SELECT 'SQL' AS Nome
    UNION ALL SELECT 'Hardware'
    UNION ALL SELECT 'Segurança digital'
    UNION ALL SELECT 'Periféricos'
    UNION ALL SELECT 'Internet'
) v
WHERE c.Nome = 'Tecnologia e Programação';

INSERT IGNORE INTO CatalogoHabilidades (CategoriaId, Nome)
SELECT c.Id, v.Nome FROM Categorias c
JOIN (
    SELECT 'Prevenção de doenças transmissíveis' AS Nome
) v
WHERE c.Nome = 'Saúde e Bem-estar';

INSERT IGNORE INTO CatalogoHabilidades (CategoriaId, Nome)
SELECT c.Id, v.Nome FROM Categorias c
JOIN (
    SELECT 'Comunicação' AS Nome
) v
WHERE c.Nome = 'Comunicação e Desenvolvimento Pessoal';
