using Microsoft.AspNetCore.Mvc;
using Habilia.DTOs;
using Habilia.Services;

namespace Habilia.Controllers;

[ApiController, Route("api/auth")]
public class AuthController(AuthService auth) : ControllerBase
{
    [HttpPost("cadastro")]
    public async Task<IActionResult> Cadastro(CadastroDto dto) => StatusCode(201, await auth.CadastrarAsync(dto));

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto dto) => Ok(await auth.LoginAsync(dto));
}
