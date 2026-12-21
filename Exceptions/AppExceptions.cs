namespace Habilia.Exceptions
{
    /// <summary>Base das exceções de negócio. Cada uma carrega o status HTTP correspondente.</summary>
    public abstract class AppException : Exception
    {
        public int StatusCode { get; }

        protected AppException(string mensagem, int statusCode) : base(mensagem)
        {
            StatusCode = statusCode;
        }
    }

    /// <summary>Regra de negócio violada ou dado inválido (400).</summary>
    public class BusinessException : AppException
    {
        public BusinessException(string mensagem) : base(mensagem, StatusCodes.Status400BadRequest) { }
    }

    /// <summary>Credenciais inválidas ou token ausente (401).</summary>
    public class NaoAutorizadoException : AppException
    {
        public NaoAutorizadoException(string mensagem) : base(mensagem, StatusCodes.Status401Unauthorized) { }
    }

    /// <summary>Recurso não encontrado (404).</summary>
    public class NotFoundException : AppException
    {
        public NotFoundException(string mensagem) : base(mensagem, StatusCodes.Status404NotFound) { }
    }

    /// <summary>Conflito com o estado atual dos dados, ex.: e-mail duplicado (409).</summary>
    public class ConflictException : AppException
    {
        public ConflictException(string mensagem) : base(mensagem, StatusCodes.Status409Conflict) { }
    }
}
