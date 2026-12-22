using System.Text;
using Habilia.Authorization;
using Habilia.Data;
using Habilia.Middleware;
using Habilia.Services;
using Microsoft.OpenApi;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

var conexao = builder.Configuration.GetConnectionString("Padrao");
var chave = builder.Configuration["Jwt:Chave"];
if (string.IsNullOrWhiteSpace(conexao) || chave is null || chave.Length < 32)
    throw new InvalidOperationException(
        "Configure ConnectionStrings:Padrao e Jwt:Chave (mínimo de 32 caracteres). Veja o README.");

builder.Services.AddDbContext<AppDbContext>(o =>
    o.UseMySql(conexao, ServerVersion.AutoDetect(conexao)));
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<HabiliaVerifyService>();
builder.Services.AddScoped<TrocaService>();
builder.Services.AddScoped<HabilidadesPerfilService>();
builder.Services.AddScoped<AdminVisaoGeralService>();
builder.Services.AddScoped<IAuthorizationHandler, AdminHandler>();
builder.Services.AddSwaggerGen(o =>
{
    o.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Type = SecuritySchemeType.Http, Scheme = "bearer", BearerFormat = "JWT"
    });
    o.AddSecurityRequirement(d => new OpenApiSecurityRequirement
    {
        [new OpenApiSecuritySchemeReference("Bearer", d)] = new List<string>()
    });
});

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o =>
{
    o.MapInboundClaims = false;
    o.TokenValidationParameters = new TokenValidationParameters
    {
        ValidIssuer = "Habilia",
        ValidAudience = "Habilia",
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(chave)),
        NameClaimType = "sub",
        RoleClaimType = "role"
    };
    // 401 e 403 no mesmo formato JSON do restante da API
    o.Events = new JwtBearerEvents
    {
        OnChallenge = ctx =>
        {
            ctx.HandleResponse();
            ctx.Response.Headers.WWWAuthenticate = "Bearer";
            return ErroMiddleware.Escrever(ctx.HttpContext, StatusCodes.Status401Unauthorized,
                "Sessão ausente ou expirada. Entre novamente.");
        },
        OnForbidden = ctx => ErroMiddleware.Escrever(ctx.HttpContext, StatusCodes.Status403Forbidden,
            "Você não tem permissão para acessar este recurso."),
        OnTokenValidated = async ctx =>
        {
            var sub = ctx.Principal?.FindFirst("sub")?.Value;
            if (!long.TryParse(sub, out var usuarioId))
            {
                ctx.Fail("Token inválido.");
                return;
            }

            var db = ctx.HttpContext.RequestServices.GetRequiredService<AppDbContext>();
            var usuario = await db.Usuarios.AsNoTracking()
                .Where(u => u.Id == usuarioId)
                .Select(u => new { u.Suspenso })
                .SingleOrDefaultAsync();

            if (usuario is null || usuario.Suspenso)
                ctx.Fail("Conta inexistente ou suspensa.");
        }
    };
});
    builder.Services.AddAuthorization(o =>
        o.AddPolicy(Politicas.Admin, p => p.RequireAuthenticatedUser().AddRequirements(new AdminRequirement())));

    var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await db.Database.MigrateAsync();
    await DbSeeder.SemearAsync(scope.ServiceProvider, app.Configuration, incluirUsuariosTeste: true);
}

app.UseMiddleware<ErroMiddleware>();

// Swagger também em produção, para validar o deploy
app.UseSwagger();
    app.UseSwaggerUI();

    app.UseDefaultFiles();   // abre wwwroot/index.html
    app.UseStaticFiles();
    app.UseAuthentication();
    app.UseAuthorization();
    app.MapControllers();
    app.Run();

public partial class Program { }
