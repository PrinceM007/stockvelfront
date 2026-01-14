// Simple chat.service.js that works with your current API
import axios from '../api/axios';
import { API_ENDPOINTS } from '../api/endpoints';

class ChatService {
  constructor() {
    this.baseUrl = API_ENDPOINTS.CHAT.BASE;
  }

  // Get all messages
  async getMessages(params = {}) {
    try {
      const response = await axios.get(this.baseUrl, { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching messages:', error);
      throw error;
    }
  }

  // Send a message
  async sendMessage(messageData) {
    try {
      const response = await axios.post(this.baseUrl, messageData);
      return response.data;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }

  // Delete a message
  async deleteMessage(messageId) {
    try {
      const response = await axios.delete(`${this.baseUrl}/${messageId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting message:', error);
      throw error;
    }
  }

  // Mark message as read
  async markAsRead(messageId) {
    try {
      const response = await axios.put(`${this.baseUrl}/${messageId}`, { read: true });
      return response.data;
    } catch (error) {
      console.error('Error marking message as read:', error);
      throw error;
    }
  }

  // Get unread message count
  async getUnreadCount() {
    try {
      // Option 1: If your API has a specific endpoint
      // const response = await axios.get(`${this.baseUrl}/unread-count`);
      // return response.data.unreadCount || 0;
      
      // Option 2: Calculate from all messages (if API doesn't have specific endpoint)
      const messages = await this.getMessages();
      
      let messagesArray = [];
      if (Array.isArray(messages)) {
        messagesArray = messages;
      } else if (messages && typeof messages === 'object') {
        if (Array.isArray(messages.items)) {
          messagesArray = messages.items;
        } else if (Array.isArray(messages.messages)) {
          messagesArray = messages.messages;
        } else if (Array.isArray(messages.data)) {
          messagesArray = messages.data;
        }
      }
      
      // Count unread messages (assuming the current user's ID is available)
      // You might need to get the current user from localStorage or context
      const currentUserId = localStorage.getItem('userId') || 'current-user';
      
      const unreadCount = messagesArray.filter(msg => 
        !msg.read && msg.senderId !== currentUserId
      ).length;
      
      console.log('📊 Unread count calculated:', unreadCount);
      return unreadCount;
      
    } catch (error) {
      console.error('Error getting unread count:', error);
      // Return 0 as fallback
      return 0;
    }
  }

  // Update a message (if needed for marking as read)
  async updateMessage(messageId, data) {
    try {
      const response = await axios.put(`${this.baseUrl}/${messageId}`, data);
      return response.data;
    } catch (error) {
      console.error('Error updating message:', error);
      throw error;
    }
  }

  // Get conversation by ID
  async getConversation(conversationId) {
    try {
      const response = await axios.get(`${this.baseUrl}/conversation/${conversationId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching conversation:', error);
      throw error;
    }
  }

  // Get conversations list
  async getConversations() {
    try {
      const response = await axios.get(`${this.baseUrl}/conversations`);
      return response.data;
    } catch (error) {
      console.error('Error fetching conversations:', error);
      throw error;
    }
  }
}

export const chatService = new ChatService();