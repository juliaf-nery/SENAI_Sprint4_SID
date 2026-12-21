using Xunit;

namespace Habilia.UnitTests;

public class CompatibilidadeTests
{
    [Fact]
    public void Compatibilidade_DevePriorizarMatchMutuo()
    {
        var usuarioEnsina = new[] { "Excel", "Oratória" };
        var usuarioAprende = new[] { "Inglês", "Figma" };

        // Candidato A: só me ensina (1 ponto)
        var candAOferece = new[] { "Inglês" };
        var candADeseja = new[] { "Violão" };

        // Candidato B: me ensina E quer aprender comigo (match mútuo = 2 pontos)
        var candBOferece = new[] { "Figma" };
        var candBDeseja = new[] { "Excel" };

        int CalcularPontos(string[] oferece, string[] deseja)
        {
            var meEnsina = oferece.Intersect(usuarioAprende, StringComparer.OrdinalIgnoreCase).Count();
            var querDeMim = deseja.Intersect(usuarioEnsina, StringComparer.OrdinalIgnoreCase).Count();
            return meEnsina + querDeMim;
        }

        int pontosA = CalcularPontos(candAOferece, candADeseja);
        int pontosB = CalcularPontos(candBOferece, candBDeseja);

        Assert.True(pontosB > pontosA);
        Assert.Equal(2, pontosB);
    }

    [Fact]
    public void Compatibilidade_SemHabilidadesEmComum_DeveRetornarZero()
    {
        var usuarioAprende = new[] { "Inglês" };
        var candidatoOferece = new[] { "Yoga", "Culinária" };

        var matches = candidatoOferece.Intersect(usuarioAprende, StringComparer.OrdinalIgnoreCase).Count();

        Assert.Equal(0, matches);
    }
}
