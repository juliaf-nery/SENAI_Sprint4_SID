using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Habilia.Authorization;
using Habilia.Data;
using Habilia.DTOs;
using Habilia.Exceptions;
using Habilia.Models;
using Habilia.Services;

namespace Habilia.Controllers;

/// <summary>
/// Área administrativa. A política vale para a classe inteira: todo endpoint criado aqui
/// nas próximas etapas já nasce restrito a administradores.
/// </summary>
[ApiController, Route("api/admin"), Authorize(Policy = Politicas.Admin)]
public class AdminController(AppDbContext db, AdminVisaoGeralService visaoGeral) : ControllerBase
{
    private long Eu => long.Parse(User.Identity!.Name!);

    // O painel chama esta rota ao abrir: confirma no servidor que a sessão é administrativa
    [HttpGet("sessao")]
    public async Task<IActionResult> Sessao() =>
        Ok(await db.Usuarios.AsNoTracking().Where(u => u.Id == Eu)
            .Select(u => new { u.Id, u.Nome, u.Email, Papel = u.Papel.ToString() })
            .SingleOrDefaultAsync() ?? throw new NotFoundException("Administrador não encontrado."));

    // Visão geral: indicadores, situação das trocas e atividades recentes. "fuso" = minutos a leste de UTC
    [HttpGet("visao-geral")]
    public async Task<IActionResult> VisaoGeral([FromQuery] int fuso = 0) => Ok(await visaoGeral.ResumoAsync(fuso));

    // Novos cadastros por período: 7d e 30d (por dia) ou 6m (por mês)
    [HttpGet("visao-geral/crescimento")]
    public async Task<IActionResult> Crescimento([FromQuery] string periodo = "30d", [FromQuery] int fuso = 0) =>
        Ok(await visaoGeral.CrescimentoAsync(periodo, fuso));

    // Gerenciamento de usuários (somente contas comuns; administradores não aparecem na lista)
    [HttpGet("usuarios")]
    public async Task<IActionResult> ListarUsuarios(
        [FromQuery] string? busca = null,
        [FromQuery] string situacao = "todas",
        [FromQuery] int pagina = 1,
        [FromQuery] int tamanho = 10)
    {
        pagina = Math.Max(1, pagina);
        tamanho = Math.Clamp(tamanho, 5, 50);

        var q = db.Usuarios.AsNoTracking().Where(u => u.Papel == Papel.USUARIO);
        if (!string.IsNullOrWhiteSpace(busca))
        {
            var b = busca.Trim();
            q = q.Where(u => u.Nome.Contains(b) || u.Email.Contains(b));
        }
        if (situacao == "ativos") q = q.Where(u => !u.Suspenso);
        else if (situacao == "suspensos") q = q.Where(u => u.Suspenso);

        var total = await q.CountAsync();
        var totalPaginas = Math.Max(1, (int)Math.Ceiling(total / (double)tamanho));
        pagina = Math.Min(pagina, totalPaginas);

        var itens = await q.OrderByDescending(u => u.CriadoEm).Skip((pagina - 1) * tamanho).Take(tamanho)
            .Select(u => new
            {
                u.Id, u.Nome, u.Email, u.CriadoEm, u.Suspenso, u.MotivoSuspensao, u.SuspensoEm,
                HabilidadesOferecidas = db.Habilidades.Count(h => h.UsuarioId == u.Id && h.Tipo == TipoHabilidade.OFERECIDA),
                TrocasRealizadas = db.Trocas.Count(t => (t.AprendizId == u.Id || t.ProfessorId == u.Id) && t.Status == StatusTroca.CONCLUIDA)
            }).ToListAsync();

        return Ok(new { total, pagina, tamanho, totalPaginas, itens });
    }

    [HttpGet("usuarios/{id:long}")]
    public async Task<IActionResult> DetalharUsuario(long id)
    {
        var u = await db.Usuarios.AsNoTracking().SingleOrDefaultAsync(x => x.Id == id && x.Papel == Papel.USUARIO)
            ?? throw new NotFoundException("Usuário não encontrado.");

        var adminNome = u.SuspensoPorAdminId is { } aid
            ? await db.Usuarios.AsNoTracking().Where(x => x.Id == aid).Select(x => x.Nome).FirstOrDefaultAsync()
            : null;

        var habilidades = await db.Habilidades.AsNoTracking().Where(h => h.UsuarioId == id)
            .OrderBy(h => h.Nome).Select(h => new { h.Nome, Tipo = h.Tipo.ToString() }).ToListAsync();

        var qualificacoesVerificadas = await db.Qualificacoes.AsNoTracking()
            .Where(q => q.UsuarioId == id && q.Status == StatusQualificacao.VERIFICADO)
            .Select(q => new { q.Id, q.Titulo, q.Instituicao, q.Validade }).ToListAsync();

        var trocas = await db.Trocas.AsNoTracking()
            .Where(t => t.AprendizId == id || t.ProfessorId == id)
            .OrderByDescending(t => t.Id).Take(30)
            .Select(t => new
            {
                t.Id, t.Titulo, t.Horas, Status = t.Status.ToString(), t.CriadoEm, t.DataHora,
                Papel = t.AprendizId == id ? "APRENDIZ" : "PROFESSOR",
                Com = db.Usuarios.Where(x => x.Id == (t.AprendizId == id ? t.ProfessorId : t.AprendizId)).Select(x => x.Nome).First()
            }).ToListAsync();

        var trocasConcluidas = await db.Trocas.CountAsync(t => (t.AprendizId == id || t.ProfessorId == id) && t.Status == StatusTroca.CONCLUIDA);

        return Ok(new
        {
            u.Id, u.Nome, u.Email, u.Descricao, u.CriadoEm,
            u.Suspenso, u.MotivoSuspensao, u.SuspensoEm, SuspensoPorAdminNome = adminNome,
            HabilidadesOferecidas = habilidades.Where(h => h.Tipo == "OFERECIDA").Select(h => h.Nome).ToList(),
            HabilidadesDesejadas = habilidades.Where(h => h.Tipo == "DESEJADA").Select(h => h.Nome).ToList(),
            QualificacoesVerificadas = qualificacoesVerificadas,
            TrocasConcluidas = trocasConcluidas,
            HistoricoTrocas = trocas
        });
    }

    [HttpPut("usuarios/{id:long}/suspender")]
    public async Task<IActionResult> SuspenderUsuario(long id, SuspensaoDto dto)
    {
        var u = await db.Usuarios.SingleOrDefaultAsync(x => x.Id == id && x.Papel == Papel.USUARIO)
            ?? throw new NotFoundException("Usuário não encontrado.");
        if (u.Suspenso) throw new ConflictException("Esta conta já está suspensa.");
        u.Suspenso = true;
        u.MotivoSuspensao = dto.Motivo.Trim();
        u.SuspensoEm = DateTime.UtcNow;
        u.SuspensoPorAdminId = Eu;
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPut("usuarios/{id:long}/reativar")]
    public async Task<IActionResult> ReativarUsuario(long id)
    {
        var u = await db.Usuarios.SingleOrDefaultAsync(x => x.Id == id && x.Papel == Papel.USUARIO)
            ?? throw new NotFoundException("Usuário não encontrado.");
        if (!u.Suspenso) throw new ConflictException("Esta conta já está ativa.");
        u.Suspenso = false;
        u.MotivoSuspensao = null;
        u.SuspensoEm = null;
        u.SuspensoPorAdminId = null;
        await db.SaveChangesAsync();
        return NoContent();
    }

    // Gerenciamento de categorias e habilidades do catálogo
    [HttpGet("categorias")]
    public async Task<IActionResult> ListarCategoriasAdmin() =>
        Ok(await db.Categorias.AsNoTracking().OrderBy(c => c.Ordem).ThenBy(c => c.Nome)
            .Select(c => new
            {
                c.Id, c.Nome, c.Ordem,
                TotalHabilidades = c.Habilidades.Count
            }).ToListAsync());

    [HttpPost("categorias")]
    public async Task<IActionResult> CriarCategoria(CategoriaAdminDto dto)
    {
        var nome = dto.Nome.Trim();
        if (await db.Categorias.AnyAsync(c => c.Nome == nome))
            throw new ConflictException("Já existe uma categoria com este nome.");
        var cat = new Categoria { Nome = nome, Ordem = dto.Ordem };
        db.Categorias.Add(cat);
        await db.SaveChangesAsync();
        return StatusCode(201, new { cat.Id, cat.Nome, cat.Ordem });
    }

    [HttpPut("categorias/{id:long}")]
    public async Task<IActionResult> EditarCategoria(long id, CategoriaAdminDto dto)
    {
        var cat = await db.Categorias.FindAsync(id) ?? throw new NotFoundException("Categoria não encontrada.");
        var nome = dto.Nome.Trim();
        if (await db.Categorias.AnyAsync(c => c.Nome == nome && c.Id != id))
            throw new ConflictException("Já existe outra categoria com este nome.");
        cat.Nome = nome;
        cat.Ordem = dto.Ordem;
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpGet("habilidades")]
    public async Task<IActionResult> ListarHabilidadesAdmin([FromQuery] string? busca = null, [FromQuery] long? categoriaId = null)
    {
        var q = db.CatalogoHabilidades.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(busca))
        {
            var b = busca.Trim();
            q = q.Where(h => h.Nome.Contains(b));
        }
        if (categoriaId is { } cid && cid > 0)
            q = q.Where(h => h.CategoriaId == cid);

        var itens = await q.OrderBy(h => h.Nome)
            .Select(h => new
            {
                h.Id, h.Nome, h.CategoriaId, h.Ativa,
                Classificacao = h.Classificacao.ToString(), h.DocumentosAceitos, h.ValidadeMeses,
                CategoriaNome = db.Categorias.Where(c => c.Id == h.CategoriaId).Select(c => c.Nome).First(),
                Oferecem = db.Habilidades.Count(u => u.CatalogoId == h.Id && u.Tipo == TipoHabilidade.OFERECIDA),
                Interessados = db.Habilidades.Count(u => u.CatalogoId == h.Id && u.Tipo == TipoHabilidade.DESEJADA)
            }).ToListAsync();

        return Ok(itens);
    }

    [HttpPost("habilidades")]
    public async Task<IActionResult> CriarHabilidade(HabilidadeCatalogoAdminDto dto)
    {
        var nome = dto.Nome.Trim();
        if (!await db.Categorias.AnyAsync(c => c.Id == dto.CategoriaId))
            throw new NotFoundException("Categoria não encontrada.");
        if (await db.CatalogoHabilidades.AnyAsync(h => h.Nome == nome))
            throw new ConflictException("Já existe uma habilidade com este nome no catálogo.");
        var h = new HabilidadeCatalogo { Nome = nome, CategoriaId = dto.CategoriaId, Ativa = true };
        db.CatalogoHabilidades.Add(h);
        await db.SaveChangesAsync();
        return StatusCode(201, new { h.Id, h.Nome, h.CategoriaId, h.Ativa });
    }

    [HttpPut("habilidades/{id:long}")]
    public async Task<IActionResult> EditarHabilidade(long id, HabilidadeCatalogoAdminDto dto)
    {
        var h = await db.CatalogoHabilidades.FindAsync(id) ?? throw new NotFoundException("Habilidade não encontrada.");
        var nome = dto.Nome.Trim();
        if (!await db.Categorias.AnyAsync(c => c.Id == dto.CategoriaId))
            throw new NotFoundException("Categoria não encontrada.");
        if (await db.CatalogoHabilidades.AnyAsync(x => x.Nome == nome && x.Id != id))
            throw new ConflictException("Já existe outra habilidade com este nome.");
        h.Nome = nome;
        h.CategoriaId = dto.CategoriaId;
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPut("habilidades/{id:long}/situacao")]
    public async Task<IActionResult> AlterarSituacaoHabilidade(long id, HabilidadeSituacaoDto dto)
    {
        var h = await db.CatalogoHabilidades.FindAsync(id) ?? throw new NotFoundException("Habilidade não encontrada.");
        h.Ativa = dto.Ativa;
        await db.SaveChangesAsync();
        return NoContent();
    }

    // Monitoramento de trocas (somente consulta para o administrador)
    [HttpGet("trocas")]
    public async Task<IActionResult> ListarTrocasAdmin(
        [FromQuery] string? busca = null,
        [FromQuery] string situacao = "TODAS",
        [FromQuery] DateOnly? de = null,
        [FromQuery] DateOnly? ate = null,
        [FromQuery] int pagina = 1,
        [FromQuery] int tamanho = 10)
    {
        pagina = Math.Max(1, pagina);
        tamanho = Math.Clamp(tamanho, 5, 50);

        var q = db.Trocas.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(situacao) && situacao.ToUpperInvariant() != "TODAS")
        {
            if (Enum.TryParse<StatusTroca>(situacao.Trim().ToUpperInvariant(), out var st))
                q = q.Where(t => t.Status == st);
        }
        if (de is { } dIni)
            q = q.Where(t => t.CriadoEm >= dIni.ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc));
        if (ate is { } dFim)
            q = q.Where(t => t.CriadoEm < dFim.AddDays(1).ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc));

        if (!string.IsNullOrWhiteSpace(busca))
        {
            var b = busca.Trim();
            var idsMatch = db.Usuarios.Where(u => u.Nome.Contains(b) || u.Email.Contains(b)).Select(u => u.Id);
            q = q.Where(t => idsMatch.Contains(t.AprendizId) || idsMatch.Contains(t.ProfessorId) || t.Titulo.Contains(b));
        }

        var total = await q.CountAsync();
        var totalPaginas = Math.Max(1, (int)Math.Ceiling(total / (double)tamanho));
        pagina = Math.Min(pagina, totalPaginas);

        var itens = await q.OrderByDescending(t => t.Id).Skip((pagina - 1) * tamanho).Take(tamanho)
            .Select(t => new
            {
                t.Id, t.Titulo, t.Horas, Status = t.Status.ToString(), t.CriadoEm, t.DataHora,
                AprendizNome = db.Usuarios.Where(u => u.Id == t.AprendizId).Select(u => u.Nome).First(),
                ProfessorNome = db.Usuarios.Where(u => u.Id == t.ProfessorId).Select(u => u.Nome).First(),
                Categoria = db.Atividades.Where(a => a.Id == t.AtividadeId).Select(a => a.Categoria).FirstOrDefault(),
                UltimaAtualizacao = t.DataHora ?? t.CriadoEm
            }).ToListAsync();

        return Ok(new { total, pagina, tamanho, totalPaginas, itens });
    }

    [HttpGet("trocas/{id:long}")]
    public async Task<IActionResult> DetalharTrocaAdmin(long id)
    {
        var t = await db.Trocas.AsNoTracking().SingleOrDefaultAsync(x => x.Id == id)
            ?? throw new NotFoundException("Troca não encontrada.");

        var aprendiz = await db.Usuarios.AsNoTracking().Where(u => u.Id == t.AprendizId)
            .Select(u => new { u.Id, u.Nome, u.Email }).FirstAsync();
        var professor = await db.Usuarios.AsNoTracking().Where(u => u.Id == t.ProfessorId)
            .Select(u => new { u.Id, u.Nome, u.Email }).FirstAsync();
        var atividade = await db.Atividades.AsNoTracking().Where(a => a.Id == t.AtividadeId)
            .Select(a => new { a.Id, a.Titulo, a.Categoria, a.Descricao }).FirstOrDefaultAsync();
        var avaliacoes = await db.Avaliacoes.AsNoTracking().Where(a => a.TrocaId == t.Id)
            .OrderBy(a => a.CriadoEm)
            .Select(a => new
            {
                a.Nota, a.Comentario, a.CriadoEm,
                AvaliadorNome = db.Usuarios.Where(u => u.Id == a.AvaliadorId).Select(u => u.Nome).First()
            }).ToListAsync();

        // Linha do tempo reconstruída com base nos registros disponíveis (sem criar tabela extra)
        var linhaDoTempo = new List<object>
        {
            new { Evento = "Troca solicitada", Data = t.CriadoEm, Detalhe = $"{aprendiz.Nome} solicitou '{t.Titulo}' para {professor.Nome} ({t.Horas} SC)." }
        };
        if (t.DataHora is { } dh)
            linhaDoTempo.Add(new { Evento = "Aula agendada", Data = dh, Detalhe = $"Horário combinado para a sessão." });
        if (t.ConfirmaAprendiz)
            linhaDoTempo.Add(new { Evento = "Conclusão confirmada pelo aprendiz", Data = t.DataHora ?? t.CriadoEm, Detalhe = aprendiz.Nome });
        if (t.ConfirmaProfessor)
            linhaDoTempo.Add(new { Evento = "Conclusão confirmada pelo professor", Data = t.DataHora ?? t.CriadoEm, Detalhe = professor.Nome });
        foreach (var av in avaliacoes)
            linhaDoTempo.Add(new { Evento = "Avaliação registrada", Data = av.CriadoEm, Detalhe = $"{av.AvaliadorNome} deu nota {av.Nota}/5" });

        return Ok(new
        {
            t.Id, t.Titulo, t.Horas, Status = t.Status.ToString(), t.CriadoEm, t.DataHora,
            t.ConfirmaAprendiz, t.ConfirmaProfessor,
            Aprendiz = aprendiz, Professor = professor, Atividade = atividade,
            Avaliacoes = avaliacoes, LinhaDoTempo = linhaDoTempo
        });
    }

    // Regras do Habilia Verify por habilidade do catálogo
    [HttpPut("habilidades/{id:long}/regra-verify")]
    public async Task<IActionResult> AtualizarRegraVerify(long id, RegraVerifyDto dto)
    {
        var h = await db.CatalogoHabilidades.FindAsync(id)
            ?? throw new NotFoundException("Habilidade não encontrada.");

        h.Classificacao = dto.Classificacao;
        h.DocumentosAceitos = dto.DocumentosAceitos?.Trim();
        h.ValidadeMeses = dto.ValidadeMeses;
        await db.SaveChangesAsync();
        return NoContent();
    }

    // Fila de análise do Habilia Verify
    [HttpGet("habiliaverify")]
    public async Task<IActionResult> ListarHabiliaVerify([FromQuery] string status = "PENDENTE")
    {
        var q = db.Qualificacoes.AsNoTracking();
        if (Enum.TryParse<StatusQualificacao>(status.Trim().ToUpperInvariant(), out var st))
            q = q.Where(x => x.Status == st);

        var itens = await q.OrderByDescending(x => x.Id)
            .Select(x => new
            {
                x.Id,
                x.Titulo,
                x.Instituicao,
                Status = x.Status.ToString(),
                x.Validade,
                UsuarioNome = db.Usuarios.Where(u => u.Id == x.UsuarioId).Select(u => u.Nome).FirstOrDefault()
            }).ToListAsync();

        return Ok(itens);
    }

    [HttpPut("habiliaverify/{id:long}/analisar")]
    public async Task<IActionResult> AnalisarHabiliaVerify(long id, AnaliseQualificacaoDto dto)
    {
        var q = await db.Qualificacoes.FindAsync(id)
            ?? throw new NotFoundException("Solicitação de verificação não encontrada.");

        q.Status = dto.Status;
        q.Motivo = dto.Motivo?.Trim();
        q.AnalisadoPorAdminId = Eu;
        q.AnalisadoEm = DateTime.UtcNow;
        if (dto.Validade is not null) q.Validade = dto.Validade;

        await db.SaveChangesAsync();
        return NoContent();
    }


    // Moderação de denúncias e avaliações
    [HttpGet("denuncias")]
    public async Task<IActionResult> ListarDenuncias([FromQuery] string status = "ABERTA")
    {
        var q = db.Denuncias.AsNoTracking();
        if (Enum.TryParse<StatusDenuncia>(status.Trim().ToUpperInvariant(), out var st))
            q = q.Where(d => d.Status == st);

        return Ok(await q.OrderByDescending(d => d.CriadoEm).ToListAsync());
    }

    [HttpPut("denuncias/{id:long}/resolver")]
    public async Task<IActionResult> ResolverDenuncia(long id, ResolverDenunciaDto dto)
    {
        var d = await db.Denuncias.FindAsync(id)
            ?? throw new NotFoundException("Denúncia não encontrada.");

        d.Status = dto.Status;
        d.ResolucaoAdmin = dto.ResolucaoAdmin?.Trim();

        if (dto.OcultarAvaliacao && d.AvaliacaoId is { } avId)
        {
            var av = await db.Avaliacoes.FindAsync(avId);
            if (av is not null)
            {
                av.Oculta = true;
                av.MotivoOcultacao = d.ResolucaoAdmin ?? "Ocultada via moderação.";
            }
        }

        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPut("avaliacoes/{id:long}/ocultar")]
    public async Task<IActionResult> OcultarAvaliacao(long id, OcultarAvaliacaoDto dto)
    {
        var av = await db.Avaliacoes.FindAsync(id)
            ?? throw new NotFoundException("Avaliação não encontrada.");

        av.Oculta = dto.Oculta;
        av.MotivoOcultacao = dto.Oculta ? dto.Motivo?.Trim() : null;
        await db.SaveChangesAsync();
        return NoContent();
    }




    public record RegraVerifyDto(ClassificacaoVerificacao Classificacao, string? DocumentosAceitos, int? ValidadeMeses);
    public record AnaliseQualificacaoDto(StatusQualificacao Status, string? Motivo, DateOnly? Validade);
    public record ResolverDenunciaDto(StatusDenuncia Status, string? ResolucaoAdmin, bool OcultarAvaliacao = false);
    public record OcultarAvaliacaoDto(bool Oculta, string? Motivo);



    /* ---------- 1. Economia de SkillCoins ---------- */
    [HttpGet("economia")]
    public async Task<IActionResult> Economia()
    {
        var usuarios = await db.Usuarios
            .AsNoTracking()
            .Where(u => u.Papel != Papel.ADMIN)
            .Select(u => new
            {
                u.Id,
                u.Nome,
                u.Email,
                SaldoHoras = u.Movimentacoes.Sum(m => m.Valor)
            })
            .OrderByDescending(u => u.SaldoHoras)
            .ToListAsync();

        var totalCirculacao = usuarios.Sum(u => u.SaldoHoras);
        var mediaPorUsuario = usuarios.Count > 0 ? Math.Round((double)totalCirculacao / usuarios.Count, 2) : 0;

        var ultimas = await db.Movimentacoes
            .AsNoTracking()
            .OrderByDescending(m => m.CriadoEm)
            .Take(20)
            .Select(m => new
            {
                m.Id,
                m.UsuarioId,
                Tipo = m.Valor >= 0 ? "CREDITO" : "DEBITO",
                Valor = Math.Abs(m.Valor),
                m.Descricao,
                CriadaEm = m.CriadoEm
            })
            .ToListAsync();

        return Ok(new
        {
            totalCirculacao,
            mediaPorUsuario,
            totalUsuarios = usuarios.Count,
            usuarios = usuarios.Take(25),
            movimentacoes = ultimas
        });
    }

    [HttpPost("economia/ajustar")]
    public async Task<IActionResult> AjustarSkillCoins(AjusteSaldoDto dto)
    {
        if (dto.Valor == 0)
            throw new BusinessException("O valor do ajuste não pode ser zero.");
        if (string.IsNullOrWhiteSpace(dto.Motivo))
            throw new BusinessException("Informe o motivo do ajuste administrativo.");

        var u = await db.Usuarios
            .Include(x => x.Movimentacoes)
            .FirstOrDefaultAsync(x => x.Id == dto.UsuarioId)
            ?? throw new NotFoundException("Usuário não encontrado.");

        var saldoAtual = u.Movimentacoes.Sum(m => m.Valor);
        if (saldoAtual + dto.Valor < 0)
            throw new BusinessException("O saldo do usuário não pode ficar negativo.");

        db.Movimentacoes.Add(new Movimentacao
        {
            UsuarioId = u.Id,
            Valor = dto.Valor,
            Descricao = $"[Admin] {dto.Motivo.Trim()}",
            CriadoEm = DateTime.UtcNow
        });

        await db.SaveChangesAsync();
        var novoSaldo = saldoAtual + dto.Valor;
        return Ok(new { u.Id, u.Nome, SaldoHoras = novoSaldo });
    }

    /* ---------- 4. Operação e Auditoria ---------- */
    [HttpGet("auditoria")]
    public async Task<IActionResult> Auditoria()
    {
        var quals = await db.Qualificacoes
            .AsNoTracking()
            .Where(q => q.Status == StatusQualificacao.VERIFICADO || q.Status == StatusQualificacao.REJEITADO)
            .OrderByDescending(q => q.Id)
            .Take(15)
            .Select(q => new
            {
                tipo = "HabiliaVerify",
                acao = q.Status == StatusQualificacao.VERIFICADO ? $"Certificado aprovado: {q.Titulo}" : $"Certificado rejeitado: {q.Titulo}",
                detalhe = q.Instituicao,
                data = q.AnalisadoEm ?? q.EnviadoEm ?? DateTime.UtcNow
            })
            .ToListAsync();

        var movsAdmin = await db.Movimentacoes
            .AsNoTracking()
            .Where(m => m.Descricao != null && m.Descricao.StartsWith("[Admin]"))
            .OrderByDescending(m => m.CriadoEm)
            .Take(15)
            .Select(m => new
            {
                tipo = "SkillCoins",
                acao = m.Descricao,
                detalhe = $"{(m.Valor >= 0 ? "+" : "-")}{Math.Abs(m.Valor)} SC (Usuário #{m.UsuarioId})",
                data = m.CriadoEm
            })
            .ToListAsync();

        var suspensos = await db.Usuarios
            .AsNoTracking()
            .Where(u => u.Suspenso)
            .Select(u => new
            {
                tipo = "Moderação",
                acao = $"Usuário suspenso: {u.Nome}",
                detalhe = u.Email,
                data = u.SuspensoEm ?? u.CriadoEm
            })
            .ToListAsync();

        var eventos = quals
            .Concat(movsAdmin)
            .Concat(suspensos)
            .OrderByDescending(e => e.data)
            .Take(30)
            .ToList();

        return Ok(eventos);
    }

    [HttpGet("auditoria/exportar-csv")]
    public async Task<IActionResult> ExportarUsuariosCsv()
    {
        var lista = await db.Usuarios
            .AsNoTracking()
            .Where(u => u.Papel != Papel.ADMIN)
            .OrderBy(u => u.Id)
            .Select(u => new
            {
                u.Id,
                u.Nome,
                u.Email,
                SaldoHoras = u.Movimentacoes.Sum(m => m.Valor),
                u.Suspenso,
                u.CriadoEm
            })
            .ToListAsync();

        var sb = new System.Text.StringBuilder();
        sb.AppendLine("Id,Nome,Email,SkillCoins,Suspenso,CriadoEm");
        foreach (var u in lista)
        {
            var nome = (u.Nome ?? "").Replace(",", " ");
            sb.AppendLine($"{u.Id},{nome},{u.Email},{u.SaldoHoras},{(u.Suspenso ? "Sim" : "Nao")},{u.CriadoEm:yyyy-MM-dd}");
        }
        var bytes = System.Text.Encoding.UTF8.GetBytes(sb.ToString());
        return File(bytes, "text/csv; charset=utf-8", "relatorio-usuarios-habilia.csv");
    }

    public record AjusteSaldoDto(long UsuarioId, int Valor, string Motivo);

}
