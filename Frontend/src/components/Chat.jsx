import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { chatService } from '../services/chatService';
import { startSpeechRecognition, speakText, stopSpeech } from '../services/speechService';
import { Send, Mic, MicOff, Volume2, VolumeX, Copy, Check, Bot, MessageCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { TIMEZONE, LOCALE, SPEECH_CLEANUP_PATTERNS } from '../constants';
import './markdown.css';

const Chat = ({ selectedLanguage }) => {
  const { chatId } = useParams();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recognition, setRecognition] = useState(null);
  const [isFromAudio, setIsFromAudio] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentSpeakingId, setCurrentSpeakingId] = useState(null);
  const [copiedMessageId, setCopiedMessageId] = useState(null);
  const [copiedCodeBlocks, setCopiedCodeBlocks] = useState(new Set());
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (chatId) {
      loadChat();
    }
  }, [chatId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadChat = async () => {
    try {
      const chat = await chatService.getChat(chatId);
      setMessages(chat.messages || []);
    } catch (error) {
      console.error('Failed to load chat:', error);
    }
  };

  const handleSendMessage = async (e) => {
    if (e) e.preventDefault();
    if (!newMessage.trim() || loading) return;

    const messageText = newMessage.trim();
    const wasFromAudio = isFromAudio;
    setNewMessage('');
    setIsFromAudio(false);
    setLoading(true);


    const userMessage = {
      id: Date.now(),
      content: messageText,
      isUser: true,
      throughAudio: wasFromAudio,
      createdAt: new Date().toISOString()
    };
    setMessages(prev => [...prev, userMessage]);

    try {
      let currentChatId = chatId;
      

      if (!chatId) {
        const newChat = await chatService.createChat();
        currentChatId = newChat.id;
        window.history.replaceState(null, '', `/chat/${currentChatId}`);

        window.dispatchEvent(new CustomEvent('chatCreated', { detail: newChat }));
      }
      
      const response = await chatService.sendMessage(currentChatId, messageText, wasFromAudio);
      

      const assistantMessage = {
        id: Date.now() + 1,
        content: response.textResponse,
        isUser: false,
        audioUrl: response.audioUrl,
        createdAt: new Date().toISOString()
      };
      


      setMessages(prev => [...prev, assistantMessage]);
      

      setTimeout(() => {
        playAudio(response.textResponse, assistantMessage.id);
      }, 500);
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setLoading(false);
    }
  };

  const startRecording = () => {
    setIsRecording(true);
    const speechRecognition = startSpeechRecognition(
      (transcript) => {
        setNewMessage(transcript);
        setIsFromAudio(true);
      },
      (error) => {
        console.error('Speech recognition error:', error);
        setIsRecording(false);
        setRecognition(null);
      },
      (finalTranscript) => {
        setNewMessage(finalTranscript);
        setIsFromAudio(true);
        setIsRecording(false);
        setRecognition(null);
      }
    );
    setRecognition(speechRecognition);
  };

  const stopRecording = () => {
    if (recognition) {
      recognition.stop();
      setRecognition(null);
    }
    setIsRecording(false);
  };



  const cleanTextForSpeech = (text) => 
    SPEECH_CLEANUP_PATTERNS.reduce((acc, [pattern, replacement]) => 
      acc.replace(pattern, replacement), text);

  const playAudio = (text, messageId) => {
    if (isSpeaking) {
      stopAudio();
      return;
    }
    
    const cleanText = cleanTextForSpeech(text);
    if (!cleanText.trim()) return;
    
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    
    setTimeout(() => {
      speakText(
        cleanText, 
        selectedLanguage,
        () => {
          setIsSpeaking(true);
          setCurrentSpeakingId(messageId);
        },
        () => {
          setIsSpeaking(false);
          setCurrentSpeakingId(null);
        }
      );
    }, 100);
  };

  const stopAudio = () => {
    stopSpeech();
    setIsSpeaking(false);
    setCurrentSpeakingId(null);
  };

  const copyToClipboard = (text, messageId) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedMessageId(messageId);
      setTimeout(() => {
        setCopiedMessageId(null);
      }, 1000);
    });
  };

  const formatDate = (dateString) => {
    const date = new Date(new Date(dateString).toLocaleString(LOCALE, { timeZone: TIMEZONE }));
    const today = new Date(new Date().toLocaleString(LOCALE, { timeZone: TIMEZONE }));
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString(LOCALE, { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
    }
  };

  const groupMessagesByDate = (messages) => {
    const groups = [];
    let currentDate = null;
    
    messages.forEach((message) => {
      const messageDate = new Date(new Date(message.createdAt).toLocaleString(LOCALE, { timeZone: TIMEZONE })).toDateString();
      
      if (messageDate !== currentDate) {
        currentDate = messageDate;
        groups.push({ type: 'date', date: message.createdAt });
      }
      
      groups.push({ type: 'message', ...message });
    });
    
    return groups;
  };

  useEffect(() => {
    const addCopyButtons = () => {
      const codeBlocks = document.querySelectorAll('.markdown-content pre');
      codeBlocks.forEach((pre, index) => {
        if (!pre.parentElement.classList.contains('code-wrapper')) {
          const wrapper = document.createElement('div');
          wrapper.className = 'code-wrapper';
          pre.parentNode.insertBefore(wrapper, pre);
          wrapper.appendChild(pre);
          
          const copyButton = document.createElement('button');
          copyButton.className = 'copy-button';
          copyButton.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
              <path d="m5 9H2a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v3"></path>
            </svg>
            <span>Copy Code</span>
          `;
          
          copyButton.onclick = (e) => {
            e.stopPropagation();
            const code = pre.querySelector('code');
            if (code) {
              navigator.clipboard.writeText(code.textContent);
              const blockId = `code-${index}`;
              setCopiedCodeBlocks(prev => new Set([...prev, blockId]));
              
              copyButton.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <polyline points="20,6 9,17 4,12"></polyline>
                </svg>
                <span>Copied</span>
              `;
              
              setTimeout(() => {
                setCopiedCodeBlocks(prev => {
                  const newSet = new Set(prev);
                  newSet.delete(blockId);
                  return newSet;
                });
                copyButton.innerHTML = `
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                    <path d="m5 9H2a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v3"></path>
                  </svg>
                  <span>Copy Code</span>
                `;
              }, 1000);
            }
          };
          
          wrapper.appendChild(copyButton);
        }
      });
    };

    const timer = setTimeout(addCopyButtons, 100);
    return () => clearTimeout(timer);
  }, [messages]);

  return (
    <div className="flex flex-col h-full px-4 pt-20 lg:px-14 lg:pt-14">
      {messages.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="p-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl w-fit mx-auto mb-4 shadow-lg">
              <MessageCircle className="h-12 w-12 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Welcome to Voice Assistant
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Start a conversation by typing a message or recording audio
            </p>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-hidden mt-4">
          <div className="h-full overflow-y-auto p-3 lg:p-4 space-y-3 lg:space-y-4 scrollbar-thin scrollbar-thumb-blue-500 scrollbar-track-transparent">
          {groupMessagesByDate(messages).map((item, index) => (
          <div key={item.type === 'date' ? `date-${index}` : item.id}>
            {item.type === 'date' ? (
              <div className="flex items-center mb-3">
                <div className="flex-1 h-px bg-gray-300 dark:bg-gray-600"></div>
                <span className="px-4 text-sm text-gray-500 dark:text-gray-400">
                  {formatDate(item.date)}
                </span>
                <div className="flex-1 h-px bg-gray-300 dark:bg-gray-600"></div>
              </div>
            ) : (
              <>
                <div
                  className={`flex ${item.isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`${item.isUser ? 'max-w-xs sm:max-w-sm md:max-w-md' : 'max-w-full'} p-4 rounded-lg shadow-lg break-words overflow-wrap-anywhere ${
                      item.isUser
                        ? 'bg-blue-600 text-white'
                        : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white'
                    }`}
                  >
                    {item.isUser ? (
                      <p className="text-sm break-words whitespace-pre-wrap">{item.content}</p>
                    ) : (
                      <div className="markdown-content break-words overflow-wrap-anywhere">
                        <ReactMarkdown 
                          remarkPlugins={[remarkGfm]} 
                          rehypePlugins={[rehypeHighlight]}
                        >
                          {item.content}
                        </ReactMarkdown>
                      </div>
                    )}
                  </div>
                </div>
                {!item.isUser && (
                  <div className="flex items-center gap-3 mt-2 ml-4">
                    {isSpeaking && currentSpeakingId === item.id ? (
                      <button
                        onClick={stopAudio}
                        className="text-red-500 hover:text-red-600 transition-colors"
                      >
                        <VolumeX className="h-5 w-5" />
                      </button>
                    ) : (
                      <button
                        onClick={() => playAudio(item.content, item.id)}
                        className="text-blue-500 hover:text-blue-600 transition-colors"
                      >
                        <Volume2 className="h-5 w-5" />
                      </button>
                    )}
                    <button
                      onClick={() => copyToClipboard(item.content, item.id)}
                      className="text-gray-500 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300 transition-colors"
                    >
                      {copiedMessageId === item.id ? (
                        <Check className="h-5 w-5" />
                      ) : (
                        <Copy className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white px-4 py-2 rounded-2xl">
              <div className="flex items-center gap-2">
                <Bot className="h-4 w-4" />
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          </div>
        )}
            <div ref={messagesEndRef} />
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-4 lg:p-6">
        <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto">
          <div className="relative flex items-end gap-2 lg:gap-3 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl lg:rounded-2xl border border-gray-200/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300 p-1.5 lg:p-2">
            <div className="flex-1 relative">
              <textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder={isRecording ? (newMessage ? "" : "Listening...") : "Type your message..."}
                className="w-full px-4 py-3 lg:px-6 lg:py-4 pr-20 bg-transparent text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none text-base lg:text-lg resize-none min-h-[5rem] md:min-h-[3rem] max-h-32 overflow-y-auto word-wrap break-words"
                disabled={loading}
                rows={1}
                style={{ height: 'auto' }}
                onInput={(e) => {
                  e.target.style.height = 'auto';
                  e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px';
                }}
              />

            </div>
            
            <button
              type="button"
              onClick={startRecording}
              className="p-2.5 lg:p-3 rounded-lg lg:rounded-xl text-white transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
              disabled={loading || isRecording}
              style={{ display: isRecording ? 'none' : 'block' }}
            >
              <Mic className="h-4 w-4 lg:h-5 lg:w-5" />
            </button>
            
            {isRecording ? (
              <button
                type="button"
                onClick={stopRecording}
                className="p-2.5 lg:p-3 rounded-lg lg:rounded-xl bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105 flex items-center justify-center"
              >
                <div className="flex items-center gap-1">
                  {[...Array(4)].map((_, i) => (
                    <div
                      key={i}
                      className="w-1 bg-white rounded-full animate-pulse"
                      style={{
                        height: `${Math.random() * 20 + 8}px`,
                        animationDelay: `${i * 0.1}s`,
                        animationDuration: '0.6s'
                      }}
                    />
                  ))}
                </div>
              </button>
            ) : (
              <button
                type="submit"
                disabled={!newMessage.trim() || loading}
                className="p-2.5 lg:p-3 rounded-lg lg:rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 text-white hover:from-blue-600 hover:to-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105 disabled:transform-none"
              >
                <Send className="h-4 w-4 lg:h-5 lg:w-5" />
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default Chat;