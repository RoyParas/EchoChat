using Microsoft.EntityFrameworkCore;
using VoiceAssistantAPI.Data;
using VoiceAssistantAPI.DTOs;
using VoiceAssistantAPI.Interfaces;
using VoiceAssistantAPI.Models;
using VoiceAssistantAPI.Services;

namespace VoiceAssistantAPI.Repositories
{
    public class ChatRepository : IChatRepository
    {
        private readonly ApplicationDbContext _context;
        private readonly AIService _aiService;
        public ChatRepository(ApplicationDbContext context, AIService aiService)
        {
            _context = context;
            _aiService = aiService;
        }

        public async Task<List<ChatDto>> GetUserChatsAsync(Guid userId)
        {
            var chats = await _context.Chats
                .Where(c => c.UserId == userId)
                .OrderByDescending(c => c.CreatedAt)
                .Select(c => new ChatDto
                {
                    Id = c.Id,
                    Title = c.Title,
                    CreatedAt = c.CreatedAt,
                    Messages = c.Messages.OrderBy(m => m.CreatedAt).Select(m => new MessageDto
                    {
                        Id = m.Id,
                        Content = m.Content,
                        IsUser = m.IsUser,
                        ThroughAudio = m.ThroughAudio,
                        CreatedAt = m.CreatedAt
                    }).ToList()
                })
                .ToListAsync();

            return chats;
        }

        public async Task<ChatDto?> GetChatByIdAsync(Guid chatId, Guid userId)
        {
            var chat = await _context.Chats
                .Where(c => c.Id == chatId && c.UserId == userId)
                .Select(c => new ChatDto
                {
                    Id = c.Id,
                    Title = c.Title,
                    CreatedAt = c.CreatedAt,
                    Messages = c.Messages.OrderBy(m => m.CreatedAt).Select(m => new MessageDto
                    {
                        Id = m.Id,
                        Content = m.Content,
                        IsUser = m.IsUser,
                        ThroughAudio = m.ThroughAudio,
                        CreatedAt = m.CreatedAt
                    }).ToList()
                })
                .FirstOrDefaultAsync();

            return chat;
        }

        public async Task<ChatDto> CreateChatAsync(Guid userId, CreateChatDto createChatDto)
        {
            // Verify user exists
            var userExists = await _context.Users.AnyAsync(u => u.Id == userId);
            if (!userExists)
                throw new UnauthorizedAccessException("User not found");

            var chat = new Chat
            {
                UserId = userId,
                Title = createChatDto.Title
            };

            _context.Chats.Add(chat);
            await _context.SaveChangesAsync();

            return new ChatDto
            {
                Id = chat.Id,
                Title = chat.Title,
                CreatedAt = chat.CreatedAt,
                Messages = new List<MessageDto>()
            };
        }

        public async Task<ChatDto> UpdateChatAsync(Guid chatId, Guid userId, UpdateChatDto updateChatDto)
        {
            var chat = await _context.Chats.FirstOrDefaultAsync(c => c.Id == chatId && c.UserId == userId);
            if (chat == null)
                throw new UnauthorizedAccessException("Chat not found or access denied");

            chat.Title = updateChatDto.Title;
            await _context.SaveChangesAsync();

            return new ChatDto
            {
                Id = chat.Id,
                Title = chat.Title,
                CreatedAt = chat.CreatedAt,
                Messages = new List<MessageDto>()
            };
        }

        public async Task<bool> DeleteChatAsync(Guid chatId, Guid userId)
        {
            var chat = await _context.Chats
                .Include(c => c.Messages)
                .FirstOrDefaultAsync(c => c.Id == chatId && c.UserId == userId);
            
            if (chat == null)
                return false;

            _context.Messages.RemoveRange(chat.Messages);
            _context.Chats.Remove(chat);
            await _context.SaveChangesAsync();
            
            return true;
        }

        public async Task<MessageResponseDto> SendMessageAsync(Guid chatId, Guid userId, SendMessageDto messageDto)
        {
            // Verify user exists
            var userExists = await _context.Users.AnyAsync(u => u.Id == userId);
            if (!userExists)
                throw new UnauthorizedAccessException("User not found");

            var chat = await _context.Chats.FirstOrDefaultAsync(c => c.Id == chatId && c.UserId == userId);
            if (chat == null)
                throw new UnauthorizedAccessException("Chat not found or access denied");

            // Save user message (text input)
            var userMessage = new Message
            {
                ChatId = chatId,
                Content = messageDto.Content,
                IsUser = true,
                ThroughAudio = messageDto.ThroughAudio
            };
            _context.Messages.Add(userMessage);

            // Process with GPT
            var gptResponse = await ProcessWithGptAsync(messageDto.Content);

            // Save assistant message (text only)
            var assistantMessage = new Message
            {
                ChatId = chatId,
                Content = gptResponse,
                IsUser = false
            };
            _context.Messages.Add(assistantMessage);

            await _context.SaveChangesAsync();

            return new MessageResponseDto
            {
                TextResponse = gptResponse
            };
        }

        public async Task<MessageResponseDto> SendAudioMessageAsync(Guid chatId, Guid userId, Stream audioStream)
        {
            // Verify user exists
            var userExists = await _context.Users.AnyAsync(u => u.Id == userId);
            if (!userExists)
                throw new UnauthorizedAccessException("User not found");

            var chat = await _context.Chats.FirstOrDefaultAsync(c => c.Id == chatId && c.UserId == userId);
            if (chat == null)
                throw new UnauthorizedAccessException("Chat not found or access denied");

            // Convert audio to text using Whisper
            var transcribedText = await ConvertSpeechToTextAsync(audioStream);

            // Save user message (audio input converted to text)
            var userMessage = new Message
            {
                ChatId = chatId,
                Content = transcribedText,
                IsUser = true,
                ThroughAudio = true
            };
            _context.Messages.Add(userMessage);

            // Process with GPT
            var gptResponse = await ProcessWithGptAsync(transcribedText);

            // Save assistant message (text only)
            var assistantMessage = new Message
            {
                ChatId = chatId,
                Content = gptResponse,
                IsUser = false
            };
            _context.Messages.Add(assistantMessage);

            await _context.SaveChangesAsync();

            return new MessageResponseDto
            {
                TextResponse = gptResponse
            };
        }

        public async Task<string> ProcessWithGptAsync(string message)
        {
            return await _aiService.GenerateResponseAsync(message);
        }

        public async Task<string> ConvertSpeechToTextAsync(Stream audioStream)
        {
            using var memoryStream = new MemoryStream();
            await audioStream.CopyToAsync(memoryStream);
            var audioBytes = memoryStream.ToArray();
            
            return await _aiService.TranscribeAudioAsync(audioBytes);
        }
    }
}