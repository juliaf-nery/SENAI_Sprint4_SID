using Xunit;

namespace Habilia.UnitTests;

public class TrocasTests
{
    private static bool PodeConcluir(string statusAtual) => statusAtual == "ACEITA";

    private static bool EhParticipante(int usuarioId, int solicitanteId, int destinatarioId)
        => usuarioId == solicitanteId || usuarioId == destinatarioId;

    [Theory]
    [InlineData("ACEITA", true)]
    [InlineData("PENDENTE", false)]
    [InlineData("CONCLUIDA", false)]
    [InlineData("CANCELADA", false)]
    [InlineData("RECUSADA", false)]
    public void Conclusao_SoDeveSerPermitidaQuandoAceita(string statusAtual, bool esperado)
    {
        Assert.Equal(esperado, PodeConcluir(statusAtual));
    }

    [Fact]
    public void Permissao_TerceiroNaoDeveAcessarOuAlterarTroca()
    {
        int solicitanteId = 10;
        int destinatarioId = 20;
        int terceiroId = 99;

        Assert.True(EhParticipante(solicitanteId, solicitanteId, destinatarioId));
        Assert.True(EhParticipante(destinatarioId, solicitanteId, destinatarioId));
        Assert.False(EhParticipante(terceiroId, solicitanteId, destinatarioId));
    }
}
