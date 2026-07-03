using Microsoft.AspNetCore.Mvc;
using VoiceAssistantAPI.DTOs;
using VoiceAssistantAPI.Interfaces;

namespace VoiceAssistantAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthRepository _authRepository;

        public AuthController(IAuthRepository authRepository)
        {
            _authRepository = authRepository;
        }

        [HttpPost("signup")]
        public async Task<IActionResult> SignUp([FromBody] SignUpDto signUpDto)
        {
            try
            {
                var existingUser = await _authRepository.GetUserByEmailAsync(signUpDto.Email);
                if (existingUser != null) return BadRequest("User already exists");

                var user = await _authRepository.CreateUserAsync(signUpDto);
                var token = _authRepository.GenerateJwtToken(user);

                return Ok(new AuthResponseDto
                {
                    Token = token,
                    UserId = user.Id,
                    Email = user.Email!
                });
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto loginDto)
        {
            var response = await _authRepository.LoginAsync(loginDto);
            return response == null ? Unauthorized("Invalid credentials") : Ok(response);
        }
    }
}