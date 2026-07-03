using System.Text;
using System.Text.Json;

namespace VoiceAssistantAPI.Services
{
    public class AIService
    {
        private readonly HttpClient _httpClient;
        private readonly IConfiguration _configuration;
        private readonly ILogger<AIService> _logger;
        private readonly string _azureApiKey;
        private readonly string _azureEndpoint;
        private readonly string _deploymentName;

        public AIService(HttpClient httpClient, IConfiguration configuration, ILogger<AIService> logger)
        {
            _httpClient = httpClient;
            _configuration = configuration;
            _logger = logger;
            _azureApiKey = _configuration["AzureOpenAI:ApiKey"] ?? "";
            _azureEndpoint = _configuration["AzureOpenAI:Endpoint"] ?? "";
            _deploymentName = _configuration["AzureOpenAI:DeploymentName"] ?? "gpt-4";
        }

        public async Task<string> TranscribeAudioAsync(byte[] audioData)
        {
            await Task.Delay(100); // Simulate processing
            return "Sample transcription: This is what the user said in the audio.";
        }

        public async Task<string> GenerateResponseAsync(string message)
        {
            if (string.IsNullOrEmpty(_azureApiKey) || string.IsNullOrEmpty(_azureEndpoint))
            {
                return $"Sample response for: '{message}'. Add Azure OpenAI credentials to get real responses.";
            }

            try
            {
                var payload = new
                {
                    messages = new[]
                    {
                        new { role = "user", content = message + "Try to keep it within 1 to 2 sentences whenever possible."}
                    },
                    max_completion_tokens = 10000
                };

                var json = JsonSerializer.Serialize(payload);
                var content = new StringContent(json, Encoding.UTF8, "application/json");

                var url = $"{_azureEndpoint}/openai/deployments/{_deploymentName}/chat/completions?api-version=2024-02-15-preview";
                _httpClient.DefaultRequestHeaders.Clear();
                _httpClient.DefaultRequestHeaders.Add("api-key", _azureApiKey);

                var response = await _httpClient.PostAsync(url, content);
                var responseContent = await response.Content.ReadAsStringAsync();

                _logger.LogInformation($"Azure OpenAI Response Status: {response.StatusCode}");

                if (response.IsSuccessStatusCode)
                {
                    var result = JsonSerializer.Deserialize<AzureOpenAIResponse>(responseContent);
                    var aiResponse = result?.choices?[0]?.message?.content ?? "Could not generate response";
                    
                    _logger.LogInformation($"Extracted AI Response: {aiResponse}");
                    return aiResponse;
                }
                else
                {
                    _logger.LogError($"Azure OpenAI Error: {response.StatusCode} - {responseContent}");
                    return "AI service temporarily unavailable.";
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Azure OpenAI error: {Message}", ex.Message);
                return "AI service temporarily unavailable.";
            }
        }
    }

    public class AzureOpenAIResponse
    {
        public AzureChoice[]? choices { get; set; }
    }

    public class AzureChoice
    {
        public AzureMessage? message { get; set; }
    }

    public class AzureMessage
    {
        public string? content { get; set; }
    }
}