namespace Habilia.Services;

public record PerfilCompatibilidadeDto(
    long UsuarioId,
    string Nome,
    int Pontuacao,
    bool MatchMutuo,
    List<string> VoceAprende,
    List<string> VoceEnsina);

public static class CompatibilidadeService
{
    public static int CalcularPontuacao(
        IEnumerable<string> euEnsino,
        IEnumerable<string> euAprendo,
        IEnumerable<string> eleOferece,
        IEnumerable<string> eleDeseja,
        string? meuNivel,
        string? nivelDele,
        bool mesmaDisponibilidade,
        bool mesmoObjetivo)
    {
        var comp = StringComparer.OrdinalIgnoreCase;
        var meEnsina = eleOferece.Intersect(euAprendo, comp).Count();
        var querDeMim = eleDeseja.Intersect(euEnsino, comp).Count();

        // Sem interesse mútuo nem unilateral relevante -> descarta
        if (meEnsina == 0 && querDeMim == 0) return 0;

        int pontos = (meEnsina * 3) + (querDeMim * 3);

        // Bônus de match mútuo (troca direta)
        if (meEnsina > 0 && querDeMim > 0) pontos += 4;

        // Critérios complementares
        if (mesmaDisponibilidade) pontos += 2;
        if (mesmoObjetivo) pontos += 1;
        if (!string.IsNullOrWhiteSpace(meuNivel) && !string.IsNullOrWhiteSpace(nivelDele)
            && !meuNivel.Equals(nivelDele, StringComparison.OrdinalIgnoreCase))
        {
            pontos += 1;
        }

        return pontos;
    }
}
