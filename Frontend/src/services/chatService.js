import api from './api';

export const chatService = {
  async getChats() {
    const response = await api.get('/chat');
    return response.data;
  },

  async getChat(chatId) {
    const response = await api.get(`/chat/${chatId}`);
    return response.data;
  },

  async createChat(title = 'New Chat') {
    const response = await api.post('/chat', { title });
    return response.data;
  },

  async updateChat(chatId, title) {
    const response = await api.put(`/chat/${chatId}`, { title });
    return response.data;
  },

  async deleteChat(chatId) {
    await api.delete(`/chat/${chatId}`);
  },

  async sendMessage(chatId, content, throughAudio = false) {
    const response = await api.post(`/chat/${chatId}/messages`, { content, throughAudio });
    return response.data;
  },

  async sendAudioMessage(chatId, audioFile) {
    const formData = new FormData();
    formData.append('audioFile', audioFile);
    
    const response = await api.post(`/chat/${chatId}/messages`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }
};