export const LANGUAGE_OPTIONS = [
  { value: 'auto', label: 'Select Language', disabled: true },
  { value: 'en-US', label: 'English' },
  { value: 'hi-IN', label: 'Hindi' }
];

export const TIMEZONE = 'Asia/Kolkata';
export const LOCALE = 'en-IN';

export const ROUTES = {
  LOGIN: '/login',
  SIGNUP: '/signup',
  HOME: '/',
  CHAT: '/chat/:chatId'
};

export const SPEECH_CLEANUP_PATTERNS = [
  [/\*\*(.*?)\*\*/g, '$1'],
  [/\*(.*?)\*/g, '$1'],
  [/#{1,6}\s*(.*)/g, '$1'],
  [/```[\s\S]*?```/g, ''],
  [/`(.*?)`/g, '$1'],
  [/\[(.*?)\]\(.*?\)/g, '$1']
];