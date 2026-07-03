using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace VoiceAssistantAPI.Migrations
{
    /// <inheritdoc />
    public partial class RemoveAudioUrl : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "AudioUrl",
                table: "Messages");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "AudioUrl",
                table: "Messages",
                type: "nvarchar(max)",
                nullable: true);
        }
    }
}
