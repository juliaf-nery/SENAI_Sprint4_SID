# Habilia

> Conhecimento compartilhado, oportunidades multiplicadas.

## Descrição do projeto

Plataforma de troca de conhecimentos. Quem ensina ganha **SkillCoins** (1 SkillCoin = 1 hora) e usa esses créditos para aprender com outras pessoas. O projeto reúne uma API REST, um banco MySQL e uma interface web servida pela própria API.

**Aplicação publicada:** _preencher com a URL após o deploy_ (Swagger em `/swagger`).

## Tecnologias utilizadas

- C# e ASP.NET Core 10
- Entity Framework Core 9 com MySQL (provedor Pomelo)
- Autenticação JWT
- Swagger (Swashbuckle)
- HTML, CSS e JavaScript (`wwwroot`)
- Docker
- xUnit

## Instruções de execução

Pré-requisitos: .NET 10 SDK, MySQL 8 e a ferramenta do EF Core (`dotnet tool install --global dotnet-ef`).

1. Crie o arquivo `appsettings.Development.json` (ignorado pelo Git):

```json
{
  "ConnectionStrings": { "Padrao": "Server=127.0.0.1;Port=3306;Database=HabiliaDB;Uid=SEU_USUARIO;Pwd=SUA_SENHA;" },
  "Jwt": { "Chave": "troque-por-uma-chave-com-32-caracteres-ou-mais" },
  "Admin": { "Email": "admin@habilia.com", "Senha": "Admin123" }
}
```

2. Crie o banco:

```bash
dotnet ef database update
```

3. Execute:

```bash
dotnet run
```

4. Abra `http://localhost:5080` (interface) ou `http://localhost:5080/swagger` (API).

5. Em um banco novo, o catálogo está vazio. Entre como administrador (`admin@habilia.com` / `Admin123`, somente em desenvolvimento) e crie categorias e habilidades antes de cadastrar usuários.

Para testar em desenvolvimento, há [seis contas de demonstração](docs/documentacao-tecnica.md#usuários-de-teste), criadas quando a aplicação inicia com o catálogo preenchido.

## Endpoints da API

Acesso: **P** público, **A** autenticado, **ADM** administrador. Rotas protegidas usam `Authorization: Bearer {token}`.

### Autenticação e conta

| Método | Rota | Acesso | Função |
|---|---|---|---|
| POST | `/api/auth/cadastro` | P | Criar conta |
| POST | `/api/auth/login` | P | Entrar e receber o token |
| GET | `/api/usuarios/me` | A | Dados, saldo e movimentações |
| DELETE | `/api/usuarios/me` | A | Excluir (anonimizar) a conta |
| GET | `/api/usuarios` | ADM | Listar usuários |

### Perfis e habilidades

| Método | Rota | Acesso | Função |
|---|---|---|---|
| GET | `/api/perfis?busca=&categoria=&tipo=&verificado=` | A | Diretório de pessoas |
| GET | `/api/perfis/{id}` | A | Perfil público |
| GET | `/api/perfis/{id}/avaliacoes` | A | Média e avaliações |
| PUT | `/api/perfil` | A | Editar nome e descrição |
| PUT | `/api/perfil/preferencias` | A | Tema e notificações |
| GET, PUT | `/api/perfil/habilidades` | A | Consultar e substituir habilidades |
| POST | `/api/habilidades` | A | Adicionar habilidade |
| DELETE | `/api/habilidades/{id}` | A | Remover habilidade |
| GET | `/api/perfis/{id}/foto` | P | Foto do perfil |
| GET | `/api/perfis/{id}/capa` | A | Capa do perfil |
| PUT, DELETE | `/api/perfil/foto` | A | Foto (até 1 MB) |
| PUT, DELETE | `/api/perfil/capa` | A | Capa (até 2 MB) |

### Catálogo e atividades

| Método | Rota | Acesso | Função |
|---|---|---|---|
| GET | `/api/categorias?busca=` | P | Categorias e habilidades |
| GET | `/api/categorias/{id}` | P | Detalhe da categoria |
| GET | `/api/atividades?busca=&categoria=` | P | Listar atividades |
| GET | `/api/atividades/{id}` | P | Detalhar atividade |
| POST | `/api/atividades` | A | Publicar |
| PUT, DELETE | `/api/atividades/{id}` | A (autor) | Editar ou desativar |
| GET | `/api/atividades/{id}/capa` | P | Imagem de capa |
| PUT | `/api/atividades/{id}/capa` | A (autor) | Enviar capa (até 2 MB) |

### Trocas e carteira

| Método | Rota | Acesso | Função |
|---|---|---|---|
| GET, POST | `/api/trocas` | A | Listar e solicitar |
| PUT | `/api/trocas/{id}/aceitar` | A (professor) | Aceitar com data futura |
| PUT | `/api/trocas/{id}/recusar` | A (professor) | Recusar |
| PUT | `/api/trocas/{id}/cancelar` | A (participante) | Cancelar |
| PUT | `/api/trocas/{id}/concluir` | A (participante) | Confirmar conclusão |
| POST | `/api/trocas/{id}/avaliacao` | A (participante) | Avaliar |
| GET | `/api/carteira` | A | Saldo, pendências e histórico |

### HabiliaVerify

| Método | Rota | Acesso | Função |
|---|---|---|---|
| POST | `/api/habiliaverify` | A | Enviar qualificação (multipart) |
| GET | `/api/habiliaverify/minhas` | A | Minhas qualificações |
| DELETE | `/api/habiliaverify/{id}` | A (dono) | Excluir |
| GET | `/api/habiliaverify/{id}/arquivo` | A (dono ou ADM) | Baixar comprovante |
| GET | `/api/habiliaverify/pendentes` | ADM | Fila pendente |
| GET | `/api/habiliaverify/admin?situacao=` | ADM | Filtrar por situação |
| PUT | `/api/habiliaverify/{id}/analise` | ADM | Aprovar ou reprovar |

### Administração (ADM)

| Método | Rota (prefixo `/api/admin`) | Função |
|---|---|---|
| GET | `/sessao` | Sessão do administrador |
| GET | `/visao-geral`, `/visao-geral/crescimento` | Indicadores e gráfico |
| GET | `/usuarios`, `/usuarios/{id}` | Consultar usuários |
| PUT | `/usuarios/{id}/suspender`, `/usuarios/{id}/reativar` | Suspender ou reativar |
| GET, POST | `/categorias`, `/habilidades` | Catálogo |
| PUT | `/categorias/{id}`, `/habilidades/{id}` | Editar catálogo |
| PUT | `/habilidades/{id}/situacao` | Ativar ou desativar |
| PUT | `/habilidades/{id}/regra-verify` | Classificação e documentos |
| GET | `/trocas`, `/trocas/{id}` | Monitorar trocas |
| GET | `/habiliaverify` | Listar qualificações (rota alternativa) |
| PUT | `/habiliaverify/{id}/analisar` | Analisar (rota alternativa) |
| GET | `/denuncias` | Listar denúncias |
| PUT | `/denuncias/{id}/resolver` | Resolver denúncia |
| PUT | `/avaliacoes/{id}/ocultar` | Marcar avaliação como oculta |

## Documentação

- [Documentação técnica](docs/documentacao-tecnica.md)
- [Documentação funcional](docs/documentacao-funcional.md)
