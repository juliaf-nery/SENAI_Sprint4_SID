using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Habilia.Authorization;
using Habilia.DTOs;
using Habilia.Services;

namespace Habilia.Controllers;

[ApiController, Route("api/habiliaverify"), Authorize]
public class HabiliaController(HabiliaVerifyService servico) : ControllerBase
{
    private long Eu => long.Parse(User.Identity!.Name!);

    [HttpPost]
    public async Task<IActionResult> Cadastrar([FromForm] QualificacaoDto dto)
    {
        await servico.CadastrarAsync(Eu, dto);
        return StatusCode(201);
    }

    [HttpGet("minhas")]
    public async Task<IActionResult> Minhas() => Ok(await servico.ListarAsync(Eu));

    [HttpGet("pendentes"), Authorize(Policy = Politicas.Admin)]
    public async Task<IActionResult> Pendentes() => Ok(await servico.ListarAsync(null, Habilia.Models.StatusQualificacao.PENDENTE));

    [HttpGet("admin"), Authorize(Policy = Politicas.Admin)]
    public async Task<IActionResult> ListarAdmin([FromQuery] string situacao = "PENDENTE")
    {
        var st = situacao.Trim().ToUpperInvariant() switch
        {
            "APROVADAS" or "VERIFICADO" => Habilia.Models.StatusQualificacao.VERIFICADO,
            "REPROVADAS" or "REJEITADO" => Habilia.Models.StatusQualificacao.REJEITADO,
            _ => Habilia.Models.StatusQualificacao.PENDENTE
        };
        return Ok(await servico.ListarAsync(null, st));
    }

    [HttpPut("{id:long}/analise"), Authorize(Policy = Politicas.Admin)]
    public async Task<IActionResult> Analisar(long id, AnaliseDto dto)
    {
        await servico.AnalisarAsync(id, Eu, dto);
        return NoContent();
    }

    [HttpGet("{id:long}/arquivo")]
    public async Task<IActionResult> Arquivo(long id)
    {
        var q = await servico.ObterAsync(id, Eu, User.IsInRole("ADMIN"));
        return q.Arquivo is null ? NotFound() : File(q.Arquivo, q.TipoArquivo!, $"certificado-{id}");
    }

    [HttpDelete("{id:long}")]
    public async Task<IActionResult> Excluir(long id)
    {
        await servico.ExcluirAsync(id, Eu);
        return NoContent();
    }
}
