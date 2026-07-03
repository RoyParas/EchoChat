using System.ComponentModel.DataAnnotations;

namespace VoiceAssistantAPI.Models
{
    public class Message
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        
        [Required]
        public Guid ChatId { get; set; }
        
        [Required]
        public string Content { get; set; } = string.Empty;
        
        [Required]
        public bool IsUser { get; set; }
        

        
        public bool ThroughAudio { get; set; } = false;
        
        public DateTime CreatedAt { get; set; } = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, TimeZoneInfo.FindSystemTimeZoneById("India Standard Time"));
        
        public Chat Chat { get; set; } = null!;
    }
}