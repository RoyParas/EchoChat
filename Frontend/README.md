# Voice Assistant Frontend

A modern React.js frontend for the Voice Assistant application built with Vite and Tailwind CSS.

## Features

- **Authentication**: Login/Signup with JWT tokens
- **Chat Interface**: Modern chat UI with message history
- **Voice Messages**: Record and send audio messages
- **Text Messages**: Type and send text messages
- **Responsive Design**: Works on desktop and mobile devices
- **Real-time Audio**: Play AI-generated audio responses

## Tech Stack

- **React.js** - Frontend framework
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client with interceptors
- **React Router** - Client-side routing
- **Lucide React** - Modern icon library

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create environment file:
   ```bash
   cp .env.example .env
   ```

3. Update `.env` with your backend API URL:
   ```
   VITE_API_BASE_URL=http://localhost:5134/api
   ```

4. Start development server:
   ```bash
   npm run dev
   ```

5. Open http://localhost:3000

## API Integration

The frontend integrates with the .NET backend API:

- **Authentication**: JWT token-based auth
- **Interceptors**: Automatic token handling and error management
- **Chat API**: Create chats, send messages (text/audio)
- **File Upload**: Audio message support with multipart/form-data

## Components

- **Login/Signup**: Authentication forms
- **Dashboard**: Welcome page with feature overview
- **Sidebar**: Chat list and navigation
- **Chat**: Message interface with text/voice input
- **ProtectedRoute**: Authentication guard

## Environment Variables

| Variable | Description | Default |
|----------|-------------|----------|
| `VITE_API_BASE_URL` | Backend API base URL | `http://localhost:5134/api` |
| `VITE_APP_NAME` | Application name | `Voice Assistant` |
| `VITE_APP_VERSION` | Application version | `1.0.0` |

## Responsive Design

- Mobile-first approach
- Collapsible sidebar on mobile
- Touch-friendly interface
- Optimized for all screen sizes