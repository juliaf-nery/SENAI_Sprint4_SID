namespace Habilia.DTOs
{
    /// <summary>Formato único de erro devolvido pela API.</summary>
    public record ErroResponse(int Status, string Mensagem, IEnumerable<string>? Erros = null);
}
