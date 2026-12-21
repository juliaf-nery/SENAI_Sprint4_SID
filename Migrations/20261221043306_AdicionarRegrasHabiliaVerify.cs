using System;
using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Habilia.Migrations
{
    /// <inheritdoc />
    public partial class AdicionarRegrasHabiliaVerify : Migration
    {
        /// <inheritdoc />
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "Classificacao",
                table: "catalogohabilidades",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "DocumentosAceitos",
                table: "catalogohabilidades",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<int>(
                name: "ValidadeMeses",
                table: "catalogohabilidades",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "MotivoOcultacao",
                table: "avaliacoes",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<bool>(
                name: "Oculta",
                table: "avaliacoes",
                type: "tinyint(1)",
                nullable: false,
                defaultValue: false);

            migrationBuilder.CreateTable(
                name: "Denuncias",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    DenuncianteId = table.Column<long>(type: "bigint", nullable: false),
                    AvaliacaoId = table.Column<long>(type: "bigint", nullable: true),
                    UsuarioDenunciadoId = table.Column<long>(type: "bigint", nullable: true),
                    Motivo = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Descricao = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Status = table.Column<int>(type: "int", nullable: false),
                    ResolucaoAdmin = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    CriadoEm = table.Column<DateTime>(type: "datetime(6)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Denuncias", x => x.Id);
                })
                .Annotation("MySql:CharSet", "utf8mb4");
        }

        /// <inheritdoc />
        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Denuncias");

            migrationBuilder.DropColumn(
                name: "Classificacao",
                table: "catalogohabilidades");

            migrationBuilder.DropColumn(
                name: "DocumentosAceitos",
                table: "catalogohabilidades");

            migrationBuilder.DropColumn(
                name: "ValidadeMeses",
                table: "catalogohabilidades");

            migrationBuilder.DropColumn(
                name: "MotivoOcultacao",
                table: "avaliacoes");

            migrationBuilder.DropColumn(
                name: "Oculta",
                table: "avaliacoes");
        }
    }
}
