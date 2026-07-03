namespace VoiceAssistantAPI.Services
{
    public interface ICloudStorageService
    {
        Task<string> UploadAudioAsync(byte[] audioData, string fileName);
        Task<bool> DeleteAudioAsync(string audioUrl);
    }
}