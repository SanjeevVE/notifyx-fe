import axios from 'axios';
import {
  USE_MOCK_DATA,
  mockUser,
  mockCampaigns,
  mockMessages,
  mockContacts,
  mockContactLists,
  mockAnalytics,
  mockSettings,
  mockApiResponse,
  mockApiError
} from './mockData';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const api = axios.create({
  baseURL: `${API_URL}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authApi = {
  signup: async (data: { email: string; password: string; full_name?: string; organization_name?: string }) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        ...mockUser,
        email: data.email,
        full_name: data.full_name || mockUser.full_name,
        organization: {
          ...mockUser.organization,
          name: data.organization_name || mockUser.organization.name,
        },
      });
    }
    const response = await api.post('/auth/signup', data);
    return response.data;
  },

  login: async (email: string, password: string) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        access_token: 'mock_token_' + Date.now(),
        token_type: 'bearer',
        user: mockUser,
      });
    }
    const formData = new FormData();
    formData.append('username', email);
    formData.append('password', password);

    const response = await api.post('/auth/login', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getMe: async () => {
    if (USE_MOCK_DATA) {
      return mockApiResponse(mockUser);
    }
    const response = await api.get('/auth/me');
    return response.data;
  },
};

// Email API
export const emailApi = {
  send: async (data: {
    to_email: string;
    to_name?: string;
    subject: string;
    html_content: string;
    text_content?: string;
    from_email?: string;
    from_name?: string;
    reply_to?: string;
  }) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        id: Date.now(),
        campaign_id: null,
        recipient_email: data.to_email,
        recipient_name: data.to_name,
        subject: data.subject,
        html_content: data.html_content,
        text_content: data.text_content,
        status: 'sent',
        message_id: 'msg_' + Math.random().toString(36).substr(2, 9),
        ses_message_id: '0000018e-' + Math.random().toString(36).substr(2, 9),
        sent_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
      });
    }
    const response = await api.post('/emails/send', data);
    return response.data;
  },

  getMessages: async (skip = 0, limit = 100) => {
    if (USE_MOCK_DATA) {
      const start = skip;
      const end = skip + limit;
      return mockApiResponse(mockMessages.slice(start, end));
    }
    const response = await api.get('/emails/messages', {
      params: { skip, limit },
    });
    return response.data;
  },

  getMessage: async (id: number) => {
    if (USE_MOCK_DATA) {
      const message = mockMessages.find(m => m.id === id);
      if (!message) {
        return mockApiError('Message not found', 404);
      }
      return mockApiResponse(message);
    }
    const response = await api.get(`/emails/messages/${id}`);
    return response.data;
  },

  verifyEmail: async (email: string) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        email,
        status: 'verified',
        message: 'Email verification initiated',
      });
    }
    const response = await api.get(`/emails/verify/${email}`);
    return response.data;
  },

  checkVerificationStatus: async (email: string) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        email,
        is_verified: true,
        verified_at: '2024-01-15T10:00:00Z',
      });
    }
    const response = await api.get(`/emails/verify-status/${email}`);
    return response.data;
  },
};

// Campaign API
export const campaignApi = {
  create: async (data: {
    name: string;
    subject: string;
    from_name: string;
    from_email: string;
    reply_to?: string;
    html_content: string;
    text_content?: string;
    scheduled_at?: string;
  }) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        id: Date.now(),
        organization_id: mockUser.organization_id,
        ...data,
        status: 'draft',
        total_recipients: 0,
        sent_count: 0,
        failed_count: 0,
        opened_count: 0,
        clicked_count: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    }
    const response = await api.post('/campaigns/', data);
    return response.data;
  },

  getAll: async (skip = 0, limit = 100) => {
    if (USE_MOCK_DATA) {
      const start = skip;
      const end = skip + limit;
      return mockApiResponse(mockCampaigns.slice(start, end));
    }
    const response = await api.get('/campaigns/', {
      params: { skip, limit },
    });
    return response.data;
  },

  getById: async (id: number) => {
    if (USE_MOCK_DATA) {
      const campaign = mockCampaigns.find(c => c.id === id);
      if (!campaign) {
        return mockApiError('Campaign not found', 404);
      }
      return mockApiResponse(campaign);
    }
    const response = await api.get(`/campaigns/${id}`);
    return response.data;
  },

  update: async (id: number, data: any) => {
    if (USE_MOCK_DATA) {
      const campaign = mockCampaigns.find(c => c.id === id);
      if (!campaign) {
        return mockApiError('Campaign not found', 404);
      }
      return mockApiResponse({
        ...campaign,
        ...data,
        updated_at: new Date().toISOString(),
      });
    }
    const response = await api.patch(`/campaigns/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({ success: true, message: 'Campaign deleted' });
    }
    const response = await api.delete(`/campaigns/${id}`);
    return response.data;
  },
};

// Contacts API
export const contactsApi = {
  getAll: async (skip = 0, limit = 100, search?: string, status?: string) => {
    if (USE_MOCK_DATA) {
      let filtered = [...mockContacts];

      if (search) {
        filtered = filtered.filter(c =>
          c.email.toLowerCase().includes(search.toLowerCase()) ||
          c.full_name?.toLowerCase().includes(search.toLowerCase()) ||
          c.company?.toLowerCase().includes(search.toLowerCase())
        );
      }

      if (status) {
        filtered = filtered.filter(c => c.status === status);
      }

      const start = skip;
      const end = skip + limit;
      return mockApiResponse({
        contacts: filtered.slice(start, end),
        total: filtered.length,
      });
    }
    const response = await api.get('/contacts/', {
      params: { skip, limit, search, status },
    });
    return response.data;
  },

  getById: async (id: number) => {
    if (USE_MOCK_DATA) {
      const contact = mockContacts.find(c => c.id === id);
      if (!contact) {
        return mockApiError('Contact not found', 404);
      }
      return mockApiResponse(contact);
    }
    const response = await api.get(`/contacts/${id}`);
    return response.data;
  },

  create: async (data: any) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        id: Date.now(),
        ...data,
        status: 'subscribed',
        total_emails_sent: 0,
        total_emails_opened: 0,
        total_emails_clicked: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    }
    const response = await api.post('/contacts/', data);
    return response.data;
  },

  update: async (id: number, data: any) => {
    if (USE_MOCK_DATA) {
      const contact = mockContacts.find(c => c.id === id);
      if (!contact) {
        return mockApiError('Contact not found', 404);
      }
      return mockApiResponse({
        ...contact,
        ...data,
        updated_at: new Date().toISOString(),
      });
    }
    const response = await api.patch(`/contacts/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({ success: true, message: 'Contact deleted' });
    }
    const response = await api.delete(`/contacts/${id}`);
    return response.data;
  },

  getLists: async () => {
    if (USE_MOCK_DATA) {
      return mockApiResponse(mockContactLists);
    }
    const response = await api.get('/contacts/lists');
    return response.data;
  },

  importContacts: async (file: File, listId?: number) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        imported: 150,
        failed: 5,
        duplicates: 10,
      });
    }
    const formData = new FormData();
    formData.append('file', file);
    if (listId) {
      formData.append('list_id', listId.toString());
    }
    const response = await api.post('/contacts/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

// Analytics API
export const analyticsApi = {
  getOverview: async () => {
    if (USE_MOCK_DATA) {
      return mockApiResponse(mockAnalytics.overview);
    }
    const response = await api.get('/analytics/overview');
    return response.data;
  },

  getRecentPerformance: async () => {
    if (USE_MOCK_DATA) {
      return mockApiResponse(mockAnalytics.recent_performance);
    }
    const response = await api.get('/analytics/recent-performance');
    return response.data;
  },

  getCampaignsByStatus: async () => {
    if (USE_MOCK_DATA) {
      return mockApiResponse(mockAnalytics.campaigns_by_status);
    }
    const response = await api.get('/analytics/campaigns-by-status');
    return response.data;
  },

  getTopCampaigns: async (limit = 10) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse(mockAnalytics.top_campaigns.slice(0, limit));
    }
    const response = await api.get('/analytics/top-campaigns', {
      params: { limit },
    });
    return response.data;
  },

  getEmailActivityChart: async (days = 7) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse(mockAnalytics.email_activity_chart.slice(-days));
    }
    const response = await api.get('/analytics/email-activity', {
      params: { days },
    });
    return response.data;
  },
};

// Settings API
export const settingsApi = {
  getOrganization: async () => {
    if (USE_MOCK_DATA) {
      return mockApiResponse(mockSettings.organization);
    }
    const response = await api.get('/settings/organization');
    return response.data;
  },

  updateOrganization: async (data: any) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        ...mockSettings.organization,
        ...data,
      });
    }
    const response = await api.patch('/settings/organization', data);
    return response.data;
  },

  getEmailSettings: async () => {
    if (USE_MOCK_DATA) {
      return mockApiResponse(mockSettings.email_settings);
    }
    const response = await api.get('/settings/email');
    return response.data;
  },

  updateEmailSettings: async (data: any) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        ...mockSettings.email_settings,
        ...data,
      });
    }
    const response = await api.patch('/settings/email', data);
    return response.data;
  },

  getTeamMembers: async () => {
    if (USE_MOCK_DATA) {
      return mockApiResponse(mockSettings.team_members);
    }
    const response = await api.get('/settings/team');
    return response.data;
  },

  inviteTeamMember: async (email: string, role: string) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        id: Date.now(),
        email,
        role,
        is_active: false,
        created_at: new Date().toISOString(),
      });
    }
    const response = await api.post('/settings/team/invite', { email, role });
    return response.data;
  },

  getApiKeys: async () => {
    if (USE_MOCK_DATA) {
      return mockApiResponse(mockSettings.api_keys);
    }
    const response = await api.get('/settings/api-keys');
    return response.data;
  },

  createApiKey: async (name: string) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        id: Date.now(),
        name,
        key: 'ak_mock_' + Math.random().toString(36).substr(2, 20),
        created_at: new Date().toISOString(),
      });
    }
    const response = await api.post('/settings/api-keys', { name });
    return response.data;
  },

  deleteApiKey: async (id: number) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({ success: true, message: 'API key deleted' });
    }
    const response = await api.delete(`/settings/api-keys/${id}`);
    return response.data;
  },
};
