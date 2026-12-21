-- Remove os 6 perfis antigos de teste que não constam mais no DbSeeder.cs
-- e todos os registros vinculados a eles (atividades, trocas, habilidades, movimentações, avaliações, qualificações).
USE HabiliaDB;

CREATE TEMPORARY TABLE _OldTestUsers AS
SELECT Id FROM Usuarios
WHERE Email IN (
    'ana.costa@teste.Habilia.local',
    'bruno.silva@teste.Habilia.local',
    'camila.oliveira@teste.Habilia.local',
    'diego.santos@teste.Habilia.local',
    'elena.ferreira@teste.Habilia.local',
    'felipe.rocha@teste.Habilia.local'
);

-- Remove avaliações ligadas a trocas desses usuários
DELETE FROM Avaliacoes
WHERE TrocaId IN (
    SELECT Id FROM Trocas
    WHERE AprendizId IN (SELECT Id FROM _OldTestUsers)
       OR ProfessorId IN (SELECT Id FROM _OldTestUsers)
)
OR AvaliadorId IN (SELECT Id FROM _OldTestUsers)
OR AvaliadoId IN (SELECT Id FROM _OldTestUsers);

-- Remove trocas desses usuários ou de atividades publicadas por eles
DELETE FROM Trocas
WHERE AprendizId IN (SELECT Id FROM _OldTestUsers)
   OR ProfessorId IN (SELECT Id FROM _OldTestUsers)
   OR AtividadeId IN (SELECT Id FROM Atividades WHERE UsuarioId IN (SELECT Id FROM _OldTestUsers));

-- Remove atividades publicadas por esses usuários
DELETE FROM Atividades WHERE UsuarioId IN (SELECT Id FROM _OldTestUsers);

-- Remove habilidades, movimentações e qualificações
DELETE FROM Habilidades WHERE UsuarioId IN (SELECT Id FROM _OldTestUsers);
DELETE FROM Movimentacoes WHERE UsuarioId IN (SELECT Id FROM _OldTestUsers);
DELETE FROM Qualificacoes WHERE UsuarioId IN (SELECT Id FROM _OldTestUsers);

-- Por fim, remove os 6 usuários antigos
DELETE FROM Usuarios WHERE Id IN (SELECT Id FROM _OldTestUsers);

DROP TEMPORARY TABLE _OldTestUsers;
