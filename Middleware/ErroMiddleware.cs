using Habilia.DTOs;
using Habilia.Exceptions;

namespace Habilia.Middleware
{
    /// <summary>
    /// Captura as exceções da aplicação e devolve sempre o mesmo formato de erro:
    /// { "status": 400, "mensagem": "...", "erros": [...] }.
    /// Erros inesperados viram 500 sem expor detalhes internos.
    /// </summary>
    public class ErroMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<ErroMiddleware> _logger;

        public ErroMiddleware(RequestDelegate next, ILogger<ErroMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext contexto)
        {
            try
            {
                await _next(contexto);
            }
            catch (AppException ex)
            {
                await Escrever(contexto, ex.StatusCode, ex.Message);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erro não tratado em {Metodo} {Caminho}", contexto.Request.Method, contexto.Request.Path);
                await Escrever(contexto, StatusCodes.Status500InternalServerError, "Erro interno do servidor.");
            }
        }

        /// <summary>Escreve a resposta de erro padronizada (também usada pelos eventos do JWT).</summary>
        public static Task Escrever(HttpContext contexto, int status, string mensagem, IEnumerable<string>? erros = null)
        {
            if (contexto.Response.HasStarted)
                return Task.CompletedTask;

            contexto.Response.StatusCode = status;
            return contexto.Response.WriteAsJsonAsync(new ErroResponse(status, mensagem, erros));
        }
    }
}
