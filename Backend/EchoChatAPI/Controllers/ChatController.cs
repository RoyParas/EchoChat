using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using VoiceAssistantAPI.DTOs;
using VoiceAssistantAPI.Interfaces;

namespace VoiceAssistantAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ChatController : ControllerBase
    {
        private readonly IChatRepository _chatRepository;

        public ChatController(IChatRepository chatRepository)
        {
            _chatRepository = chatRepository;
        }

        private Guid GetUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return Guid.Parse(userIdClaim!);
        }

        [HttpGet]
        public async Task<IActionResult> GetChats()
        {
            var userId = GetUserId();
            var chats = await _chatRepository.GetUserChatsAsync(userId);
            return Ok(chats);
        }

        [HttpGet("{chatId}")]
        public async Task<IActionResult> GetChat(Guid chatId)
        {
            var userId = GetUserId();
            var chat = await _chatRepository.GetChatByIdAsync(chatId, userId);
            
            if (chat == null)
                return NotFound("Chat not found");

            return Ok(chat);
        }

        [HttpPost]
        public async Task<IActionResult> CreateChat([FromBody] CreateChatDto createChatDto)
        {
            var userId = GetUserId();
            var chat = await _chatRepository.CreateChatAsync(userId, createChatDto);
            return Ok(chat);
        }

        [HttpPut("{chatId}")]
        public async Task<IActionResult> UpdateChat(Guid chatId, [FromBody] UpdateChatDto updateChatDto)
        {
            try
            {
                var userId = GetUserId();
                var chat = await _chatRepository.UpdateChatAsync(chatId, userId, updateChatDto);
                return Ok(chat);
            }
            catch (UnauthorizedAccessException)
            {
                return NotFound("Chat not found");
            }
        }

        [HttpDelete("{chatId}")]
        public async Task<IActionResult> DeleteChat(Guid chatId)
        {
            var userId = GetUserId();
            var deleted = await _chatRepository.DeleteChatAsync(chatId, userId);
            
            if (!deleted)
                return NotFound("Chat not found");
                
            return NoContent();
        }

        [HttpPost("{chatId}/messages")]
        public async Task<IActionResult> SendMessage(Guid chatId, [FromBody] SendMessageDto? messageDto = null)
        {
            try
            {
                var userId = GetUserId();
                
                if (Request.HasFormContentType && Request.Form.Files.Count > 0)
                {
                    var audioFile = Request.Form.Files[0];
                    if (audioFile.Length == 0) return BadRequest("Empty audio file");
                    
                    var response = await _chatRepository.SendAudioMessageAsync(chatId, userId, audioFile.OpenReadStream());
                    return Ok(response);
                }
                
                if (messageDto != null)
                {
                    var response = await _chatRepository.SendMessageAsync(chatId, userId, messageDto);
                    return Ok(response);
                }
                
                return BadRequest("Either provide JSON content or audio file");
            }
            catch (UnauthorizedAccessException)
            {
                return NotFound("Chat not found");
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
        }
    }
}