using VoiceAssistantAPI.DTOs;
using VoiceAssistantAPI.Models;

namespace VoiceAssistantAPI.Interfaces
{
    public interface IChatRepository
    {
        Task<List<ChatDto>> GetUserChatsAsync(Guid userId);
        Task<ChatDto?> GetChatByIdAsync(Guid chatId, Guid userId);
        Task<ChatDto> CreateChatAsync(Guid userId, CreateChatDto createChatDto);
        Task<ChatDto> UpdateChatAsync(Guid chatId, Guid userId, UpdateChatDto updateChatDto);
        Task<bool> DeleteChatAsync(Guid chatId, Guid userId);
        Task<MessageResponseDto> SendMessageAsync(Guid chatId, Guid userId, SendMessageDto messageDto);
        Task<MessageResponseDto> SendAudioMessageAsync(Guid chatId, Guid userId, Stream audioStream);
        Task<string> ProcessWithGptAsync(string message);
        Task<string> ConvertSpeechToTextAsync(Stream audioStream);
    }
}