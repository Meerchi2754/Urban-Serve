import api from '../config/api';

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  status: 'NEW' | 'RESOLVED';
  reply?: string | null;
  repliedAt?: string | null;
  createdAt: string;
  user?: {
    id: number;
    name: string;
    email: string;
  };
}

export interface ContactMessageStats {
  total: number;
  new: number;
  resolved: number;
}

export interface SubmitContactData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface GetMessagesParams {
  page?: number;
  limit?: number;
  status?: 'new' | 'resolved';
}

export const contactService = {
  // Public - Submit contact form
  submitContact: async (data: SubmitContactData) => {
    const response = await api.post('/contact', data);
    return response.data.data;
  },

  // Sub-Admin - Get all messages
  getMessages: async (params: GetMessagesParams = {}) => {
    const response = await api.get('/contact/messages', { params });
    return {
      messages: response.data.data as ContactMessage[],
      pagination: response.data.pagination,
    };
  },

  // Sub-Admin - Get single message
  getMessage: async (messageId: number) => {
    const response = await api.get(`/contact/messages/${messageId}`);
    return response.data.data as ContactMessage;
  },

  // Sub-Admin - Reply to message
  replyToMessage: async (messageId: number, replyMessage: string) => {
    const response = await api.post(`/contact/messages/${messageId}/reply`, {
      replyMessage,
    });
    return response.data.data as ContactMessage;
  },

  // Sub-Admin - Mark as resolved
  resolveMessage: async (messageId: number) => {
    const response = await api.patch(`/contact/messages/${messageId}/resolve`);
    return response.data.data as ContactMessage;
  },

  // Sub-Admin - Get stats
  getStats: async () => {
    const response = await api.get('/contact/messages/stats');
    return response.data.data as ContactMessageStats;
  },
};
