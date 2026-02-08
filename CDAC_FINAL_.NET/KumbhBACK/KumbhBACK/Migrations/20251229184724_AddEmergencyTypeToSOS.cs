using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace KumbhBACK.Migrations
{
    /// <inheritdoc />
    public partial class AddEmergencyTypeToSOS : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "EmergencyType",
                table: "SOSRequests",
                type: "varchar(50)",
                maxLength: 50,
                nullable: false,
                defaultValue: "")
                .Annotation("MySql:CharSet", "utf8mb4");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "EmergencyType",
                table: "SOSRequests");
        }
    }
}
