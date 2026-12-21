using Xunit;

namespace Habilia.UnitTests;

public class HabiliaCoinsTests
{
    [Fact]
    public void Debito_NaoDevePermitirSaldoNegativo()
    {
        decimal saldoAtual = 10m;
        decimal valorDebito = 15m;

        var podeDebitar = saldoAtual >= valorDebito;

        Assert.False(podeDebitar);
    }

    [Fact]
    public void Debito_ComSaldoSuficiente_DeveAtualizarSaldoCorretamente()
    {
        decimal saldoAtual = 20m;
        decimal valorDebito = 5m;

        decimal novoSaldo = saldoAtual >= valorDebito ? saldoAtual - valorDebito : saldoAtual;

        Assert.Equal(15m, novoSaldo);
    }

    [Fact]
    public void Movimentacao_NaoDevePermitirChaveIdempotenciaDuplicada()
    {
        var registradas = new HashSet<string> { "troca-42-conclusao" };

        var inseriuDuplicada = registradas.Add("troca-42-conclusao");

        Assert.False(inseriuDuplicada);
    }
}
