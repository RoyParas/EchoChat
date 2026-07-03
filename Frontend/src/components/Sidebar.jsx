import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { chatService } from '../services/chatService';
import { authService } from '../services/authService';
import { Plus, MessageCircle, LogOut, Menu, X, MoreHorizontal } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

const Sidebar = ({ isOpen, setIsOpen }) => {
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
  const [renameModal, setRenameModal] = useState({ open: false, chatId: null, title: '' });
  const [deleteModal, setDeleteModal] = useState({ open: false, chatId: null });
  const [chatModal, setChatModal] = useState({ open: false, title: '' });
  const navigate = useNavigate();
  const { chatId } = useParams();

  useEffect(() => {
    loadChats();
    
    // Listen for chat creation from Chat component
    const handleChatCreated = (event) => {
      setChats(prev => [event.detail, ...prev]);
    };
    
    window.addEventListener('chatCreated', handleChatCreated);
    return () => window.removeEventListener('chatCreated', handleChatCreated);
  }, []);

  useEffect(() => {
    const handleClickOutside = () => {
      setDropdownOpen(null);
    };
    if (dropdownOpen) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [dropdownOpen]);

  const loadChats = async () => {
    try {
      const chatList = await chatService.getChats();
      setChats(chatList);
    } catch (error) {
      console.error('Failed to load chats:', error);
    }
  };

  const createNewChat = () => {
    setChatModal({ open: true, title: '' });
  };

  const renameChat = async (chatId, newTitle) => {
    try {
      await chatService.updateChat(chatId, newTitle);
      setChats(prev => prev.map(chat => 
        chat.id === chatId ? { ...chat, title: newTitle } : chat
      ));
    } catch (error) {
      console.error('Failed to rename chat:', error);
    }
  };

  const deleteChat = async (deleteChatId) => {
    try {
      await chatService.deleteChat(deleteChatId);
      setChats(prev => prev.filter(chat => chat.id !== deleteChatId));
      if (chatId === deleteChatId) {
        navigate('/');
      }
    } catch (error) {
      console.error('Failed to delete chat:', error);
    }
  };

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };


  return (
    <>


      {/* Overlay */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md border-r border-gray-200/50 dark:border-gray-700/50 shadow-xl transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 overflow-visible ${
          isOpen ? 'translate-x-0' : 'max-md:-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-4 border-b border-gray-200/50 dark:border-gray-700/50">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg shadow-lg">
                  <MessageCircle className="h-4 w-4 text-white" />
                </div>
                <h1 className="font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent text-2xl">Echo Chat</h1>
              </div>
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="md:hidden p-2 rounded-xl bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 hover:from-gray-300 hover:to-gray-400 dark:hover:from-gray-600 dark:hover:to-gray-500 transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105"
              >
                {isOpen ? <X className="h-5 w-5 text-gray-700 dark:text-gray-300" /> : <Menu className="h-5 w-5 text-gray-700 dark:text-gray-300" />}
              </button>
            </div>
            <button
              onClick={createNewChat}
              disabled={loading}
              className="w-full flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 text-sm"
            >
              <Plus className="h-3 w-3" />
              {loading ? 'Creating...' : 'New Chat'}
            </button>
          </div>

          {/* Chat list */}
          <div className="flex-1 overflow-y-auto overflow-x-visible p-2">
            <div className="space-y-2">
              {chats.map((chat) => (
                <div key={chat.id} className="group relative">
                  <button
                    onClick={() => {
                      navigate(`/chat/${chat.id}`);
                      setIsOpen(false);
                    }}
                    className={`min-h-[60px] w-full text-left p-3 rounded-lg transition-all duration-200 ${
                      chatId === chat.id
                        ? 'bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border border-blue-200 dark:border-blue-700/50 shadow-md'
                        : 'hover:bg-gray-50 dark:hover:bg-gray-700/50 border border-transparent hover:shadow-md'
                    }`}
                  >
                    <div className="font-medium text-sm text-gray-900 dark:text-white truncate">
                      {chat.title}
                    </div>
                    {chat.messages?.length > 0 && (
                      <div className="text-xs text-gray-400 dark:text-gray-500 mt-1 truncate">
                        {chat.messages[chat.messages.length - 1]?.content}
                      </div>
                    )}
                  </button>
                  
                  {/* Dropdown Menu */}
                  <div className={`absolute right-2 top-2 transition-opacity ${
                    dropdownOpen === chat.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  }`}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        const rect = e.currentTarget.getBoundingClientRect();
                        setDropdownPosition({ top: rect.bottom, left: rect.left });
                        setDropdownOpen(dropdownOpen === chat.id ? null : chat.id);
                      }}
                      className="p-1 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 rounded"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                    

                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="p-3 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2">
              <button
                onClick={handleLogout}
                className="flex-1 flex items-center gap-2 px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors hover:text-gray-900 dark:hover:text-white"
              >
                <LogOut className="h-3 w-3" />
                Sign Out
              </button>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </div>
      
      {/* Dropdown Menu - Outside sidebar to prevent clipping */}
      {dropdownOpen && (
        <div className="fixed bg-white dark:bg-gray-700 rounded-lg shadow-xl border border-gray-200/50 dark:border-gray-600/50 p-1 z-[100] min-w-[120px] backdrop-blur-sm" style={{ left: `${dropdownPosition.left}px`, top: `${dropdownPosition.top}px` }}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setRenameModal({ open: true, chatId: dropdownOpen, title: chats.find(c => c.id === dropdownOpen)?.title || '' });
              setDropdownOpen(null);
            }}
            className="w-full text-left px-3 py-1.5 text-xs text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-gray-600 transition-colors"
          >
            Rename Chat
          </button>
          <div className="border-t border-gray-200 dark:border-gray-600 my-1"></div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setDeleteModal({ open: true, chatId: dropdownOpen });
              setDropdownOpen(null);
            }}
            className="w-full text-left px-3 py-1.5 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-gray-600 transition-colors"
          >
            Delete Chat
          </button>
        </div>
      )}
      
      {/* Rename Modal */}
      {renameModal.open && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-96 mx-4 shadow-2xl">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Rename Chat</h3>
            <input
              type="text"
              value={renameModal.title}
              onChange={(e) => setRenameModal(prev => ({ ...prev, title: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors mb-4"
              placeholder="Enter chat name"
              autoFocus
            />
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setRenameModal({ open: false, chatId: null, title: '' })}
                className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  renameChat(renameModal.chatId, renameModal.title);
                  setRenameModal({ open: false, chatId: null, title: '' });
                }}
                className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 font-medium"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Delete Confirmation Modal */}
      {deleteModal.open && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-96 mx-4 shadow-2xl">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Delete Chat</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">Are you sure you want to delete this chat? This action cannot be undone.</p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteModal({ open: false, chatId: null })}
                className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  deleteChat(deleteModal.chatId);
                  setDeleteModal({ open: false, chatId: null });
                }}
                className="px-6 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg hover:from-red-700 hover:to-red-800 transition-all duration-200 font-medium"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* New Chat Modal */}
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
                onClick={async () => {
                  try {
                    const newChat = await chatService.createChat(chatModal.title || 'New Chat');
                    setChats(prev => [newChat, ...prev]);
                    navigate(`/chat/${newChat.id}`);
                    setIsOpen(false);
                    setChatModal({ open: false, title: '' });
                  } catch (error) {
                    console.error('Failed to create chat:', error);
                  }
                }}
                className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 font-medium"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;