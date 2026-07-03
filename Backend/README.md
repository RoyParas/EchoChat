# Voice Assistant API

A .NET Web API for Text-to-Speech/Speech-to-Text conversion using Azure OpenAI integration.

## Features

- JWT Authentication with IdentityUser
- Chat management with message history
- Text-to-Speech and Speech-to-Text conversion
- Repository pattern implementation
- Swagger API documentation
- Sample data when API keys are not provided

## Project Structure

```
VoiceAssistantAPI/
├── Controllers/
│   ├── AuthController.cs      # Authentication endpoints
│   └── ChatController.cs      # Chat and message endpoints
├── Data/
│   └── ApplicationDbContext.cs # Entity Framework DbContext
├── DTOs/
│   ├── AuthDTOs.cs           # Authentication data transfer objects
│   └── ChatDTOs.cs           # Chat and message DTOs
├── Interfaces/
│   ├── IAuthRepository.cs     # Authentication repository interface
│   └── IChatRepository.cs     # Chat repository interface
├── Models/
│   ├── User.cs               # User model (IdentityUser)
│   ├── Chat.cs               # Chat model
│   └── Message.cs            # Message model
├── Repositories/
│   ├── AuthRepository.cs     # Authentication repository implementation
│   └── ChatRepository.cs     # Chat repository implementation
└── Migrations/               # Entity Framework migrations
```

## Configuration

### appsettings.json

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=VoiceAssistantDB;Trusted_Connection=true;MultipleActiveResultSets=true"
  },
  "Jwt": {
    "SecretKey": "ThisIsMySuperSuperSuperSecretKey",
    "Issuer": "VoiceAssistantAPI",
    "Audience": "VoiceAssistantClient"
  },
  "AzureOpenAI": {
    "ApiKey": "",
    "Endpoint": "https://your-resource-name.openai.azure.com",
    "DeploymentName": "gpt-4"
  }
}
```

## API Endpoints

### Authentication

- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - Login user

### Chat Management (Requires Authentication)

- `GET /api/chat` - Get all user chats
- `GET /api/chat/{chatId}` - Get specific chat by ID
- `POST /api/chat` - Create new chat
- `POST /api/chat/{chatId}/messages` - **Unified endpoint** for both text and audio

## Unified Message API

**Single endpoint handles both input types:**

### Text Message (JSON)
```json
{
  "content": "Hello, how are you?"
}
```

### Audio Message (File Upload)
Send as `multipart/form-data` with audio file in the request body.

## Database Storage

- **Content**: Always stores text (original or transcribed)
- **ThroughAudio**: Boolean flag indicating input method
  - `false` = Text input
  - `true` = Audio input (converted to text)
- **AudioUrl**: Generated audio response from TTS

## Authentication

The API uses JWT Bearer token authentication. When making requests to protected endpoints:

1. Include the token in the Authorization header
2. **Important**: Provide only the token value, NOT the "Bearer " prefix
3. Example: `Authorization: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`

## Database

The API uses Entity Framework Core with SQL Server LocalDB. The database is automatically created when you run the application.

## Running the Application

1. Navigate to the project directory:
   ```bash
   cd Backend/VoiceAssistantAPI
   ```

2. Run the application:
   ```bash
   dotnet run
   ```

3. Access Swagger UI at: `https://localhost:7xxx/swagger`

## Sample Data

When Azure OpenAI credentials are not provided in configuration, the API returns sample data:
- GPT responses: Sample text responses
- Text-to-Speech: Sample audio URLs
- Speech-to-Text: Sample transcriptions

Once you add your Azure OpenAI credentials to the configuration, the API will work with actual Azure OpenAI services without requiring code changes.

## Usage Flow

1. **Sign up/Login** to get JWT token
2. **Create a chat** to start conversation
3. **Send messages** (text or audio) to the chat
4. **Receive responses** with both text and audio format
5. **Access chat history** by chat ID

## Security Features

- JWT token-based authentication
- User isolation (users can only access their own chats)
- Password hashing with ASP.NET Core Identity
- CORS enabled for frontend integration