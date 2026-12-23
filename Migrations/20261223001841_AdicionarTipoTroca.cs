using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Habilia.Migrations
{
    /// <inheritdoc />
    public partial class AdicionarTipoTroca : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Tipo",
                table: "trocas",
                type: "varchar(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "COM_CREDITO");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Tipo",
                table: "trocas");
        }
    }
}
