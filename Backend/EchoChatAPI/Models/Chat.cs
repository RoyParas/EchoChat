using System.ComponentModel.DataAnnotations;

namespace VoiceAssistantAPI.Models
{
    public class Chat
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        
        [Required]
        public Guid UserId { get; set; }
        
        public string Title { get; set; } = "New Chat";
        
        public DateTime CreatedAt { get; set; } = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, TimeZoneInfo.FindSystemTimeZoneById("India Standard Time"));
        
        public User User { get; set; } = null!;
        
        public ICollection<Message> Messages { get; set; } = new List<Message>();
    }
}