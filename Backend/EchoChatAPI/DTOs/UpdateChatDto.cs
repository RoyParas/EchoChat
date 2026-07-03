using System.ComponentModel.DataAnnotations;

namespace VoiceAssistantAPI.DTOs
{
    public class UpdateChatDto
    {
        [Required]
        [StringLength(100)]
        public string Title { get; set; } = string.Empty;
    }
}