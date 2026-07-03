using System.ComponentModel.DataAnnotations;

namespace VoiceAssistantAPI.DTOs
{
    public class CreateChatDto
    {
        public string Title { get; set; } = "New Chat";
    }
    
    public class ChatDto
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public List<MessageDto> Messages { get; set; } = new();
    }
    
    public class MessageDto
    {
        public Guid Id { get; set; }
        public string Content { get; set; } = string.Empty;
        public bool IsUser { get; set; }

        public bool ThroughAudio { get; set; }
        public DateTime CreatedAt { get; set; }
    }
    
    public class SendMessageDto
    {
        [Required]
        public string Content { get; set; } = string.Empty;
        public bool ThroughAudio { get; set; } = false;
    }
    
    public class MessageResponseDto
    {
        public string TextResponse { get; set; } = string.Empty;
    }
}