import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { chatService } from '../services/chatService';
import { MessageCircle, Mic, Type } from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();
  const [chatModal, setChatModal] = useState({ open: false, title: '' });

  const createNewChat = async (title) => {
    try {
      const newChat = await chatService.createChat(title);
      navigate(`/chat/${newChat.id}`);
    } catch (error) {
      console.error('Failed to create chat:', error);
    }
  };

  return (
    <div className="h-full flex items-center justify-center p-4 sm:p-6 md:p-4 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="max-w-2xl w-full text-center px-2 sm:px-4">
        <div className="mb-6 sm:mb-8 md:mb-6">
          <div className="flex justify-center mb-4 sm:mb-6 md:mb-4">
            <div className="p-3 sm:p-4 md:p-4 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 rounded-xl sm:rounded-2xl md:rounded-2xl shadow-2xl animate-pulse">
              <MessageCircle className="h-10 w-10 sm:h-12 sm:w-12 md:h-12 md:w-12 text-white" />
            </div>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-2 sm:mb-3 md:mb-3 leading-tight">
            Welcome to Voice Assistant
          </h1>
          <p className="text-base sm:text-lg md:text-lg text-gray-600 dark:text-gray-400 mb-6 sm:mb-8 md:mb-6 px-2">
            Start a conversation using text or voice messages
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 sm:gap-6 md:gap-6 mb-6 sm:mb-8 md:mb-6">
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm p-4 sm:p-6 md:p-5 rounded-lg sm:rounded-xl md:rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/50 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
            <div className="p-2.5 sm:p-3 md:p-3 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg sm:rounded-xl md:rounded-2xl w-fit mx-auto mb-3 sm:mb-4 md:mb-3 shadow-lg">
              <Type className="h-6 w-6 sm:h-7 sm:w-7 md:h-7 md:w-7 text-white" />
            </div>
            <h3 className="text-base sm:text-lg md:text-lg font-bold text-gray-900 dark:text-white mb-2 sm:mb-3 md:mb-2">
              Text Messages
            </h3>
            <p className="text-xs sm:text-sm md:text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              Type your questions and get instant responses from the AI assistant
            </p>
          </div>

          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm p-4 sm:p-6 md:p-5 rounded-lg sm:rounded-xl md:rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/50 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
            <div className="p-2.5 sm:p-3 md:p-3 bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg sm:rounded-xl md:rounded-2xl w-fit mx-auto mb-3 sm:mb-4 md:mb-3 shadow-lg">
              <Mic className="h-6 w-6 sm:h-7 sm:w-7 md:h-7 md:w-7 text-white" />
            </div>
            <h3 className="text-base sm:text-lg md:text-lg font-bold text-gray-900 dark:text-white mb-2 sm:mb-3 md:mb-2">
              Voice Messages
            </h3>
            <p className="text-xs sm:text-sm md:text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              Speak naturally and receive both text and audio responses
            </p>
          </div>
        </div>

        <button
          onClick={() => setChatModal({ open: true, title: '' })}
          className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white px-6 py-2.5 sm:px-8 sm:py-3 md:px-8 md:py-3 rounded-lg sm:rounded-xl md:rounded-2xl text-base sm:text-lg md:text-lg font-bold hover:from-blue-700 hover:via-purple-700 hover:to-indigo-700 transition-all duration-300 shadow-2xl hover:shadow-3xl transform hover:-translate-y-1 hover:scale-105 w-full sm:w-auto"
        >
          Start New Conversation
        </button>

        <div className="mt-4 sm:mt-6 md:mt-8 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
          <p>Powered by OpenAI GPT and Whisper</p>
        </div>
      </div>
      
      {/* Chat Name Modal */}
      {chatModal.open && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-96 mx-4 shadow-2xl">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">New Chat</h3>
            <input
              type="text"
              value={chatModal.title}
              onChange={(e) => setChatModal(prev => ({ ...prev, title: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors mb-4"
              placeholder="Enter chat name"
              autoFocus
            />
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setChatModal({ open: false, title: '' })}
                className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  createNewChat(chatModal.title || 'New Chat');
                  setChatModal({ open: false, title: '' });
                }}
                className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 font-medium"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;