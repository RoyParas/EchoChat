using Microsoft.AspNetCore.Identity;

namespace VoiceAssistantAPI.Models
{
    public class User : IdentityUser<Guid>
    {
        public User()
        {
            Id = Guid.NewGuid();
        }
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        
        public ICollection<Chat> Chats { get; set; } = new List<Chat>();
    }
}