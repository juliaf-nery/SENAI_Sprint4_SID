using System.Net;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

namespace Habilia.IntegrationTests;

public class SecurityEndpointsTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly HttpClient _client;

    public SecurityEndpointsTests(WebApplicationFactory<Program> factory)
    {
        _client = factory.CreateClient();
    }

    [Theory]
    [InlineData("/api/admin/usuarios")]
    [InlineData("/api/admin/habilidades")]
    [InlineData("/api/usuarios/me")]
    [InlineData("/api/trocas")]
    [InlineData("/api/carteira")]
    public async Task EndpointsProtegidos_SemToken_DevemRetornar401(string url)
    {
        var resposta = await _client.GetAsync(url);

        Assert.Equal(HttpStatusCode.Unauthorized, resposta.StatusCode);
    }

    [Fact]
    public async Task EndpointAdmin_ComTokenInvalido_DeveRetornar401()
    {
        var request = new HttpRequestMessage(HttpMethod.Get, "/api/admin/usuarios");
        request.Headers.Authorization =
            new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", "token.invalido.aqui");

        var resposta = await _client.SendAsync(request);

        Assert.Equal(HttpStatusCode.Unauthorized, resposta.StatusCode);
    }
}
