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

  // Email Logs
  getLogs: async (params: {
    page?: number;
    page_size?: number;
    campaign_id?: number;
    contact_id?: number;
    status?: string;
    search?: string;
    days?: number;
  } = {}) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        items: [],
        total: 0,
        page: params.page || 1,
        page_size: params.page_size || 50,
        total_pages: 0,
        total_sent: 0,
        total_delivered: 0,
        total_opened: 0,
        total_clicked: 0,
        total_bounced: 0,
        total_failed: 0,
      });
    }
    const response = await api.get('/emails/logs', { params });
    return response.data;
  },

  getLogEvents: async (messageId: number) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse([]);
    }
    const response = await api.get(`/emails/logs/${messageId}/events`);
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

  getAll: async (page = 1, pageSize = 100) => {
    if (USE_MOCK_DATA) {
      const start = (page - 1) * pageSize;
      const end = start + pageSize;
      return mockApiResponse({ items: mockCampaigns.slice(start, end), total: mockCampaigns.length });
    }
    const response = await api.get('/campaigns/', {
      params: { page, page_size: pageSize },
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
  getAll: async (page = 1, pageSize = 100, search?: string, status?: string) => {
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

      const start = (page - 1) * pageSize;
      const end = start + pageSize;
      return mockApiResponse({
        items: filtered.slice(start, end),
        total: filtered.length,
      });
    }
    const response = await api.get('/contacts/', {
      params: { page, page_size: pageSize, search, status },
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

  createList: async (data: { name: string; description?: string }) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        id: Date.now(),
        ...data,
        contact_count: 0,
        is_active: true,
        created_at: new Date().toISOString(),
      });
    }
    const response = await api.post('/contacts/lists', data);
    return response.data;
  },

  updateList: async (listId: number, data: { name?: string; description?: string }) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({ id: listId, ...data });
    }
    const response = await api.patch(`/contacts/lists/${listId}`, data);
    return response.data;
  },

  deleteList: async (listId: number) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({ success: true });
    }
    const response = await api.delete(`/contacts/lists/${listId}`);
    return response.data;
  },

  addContactsToList: async (listId: number, contactIds: number[]) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({ added: contactIds.length });
    }
    const response = await api.post(`/contacts/lists/${listId}/contacts`, { contact_ids: contactIds });
    return response.data;
  },

  removeContactFromList: async (listId: number, contactId: number) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({ success: true });
    }
    const response = await api.delete(`/contacts/lists/${listId}/contacts/${contactId}`);
    return response.data;
  },

  getContactLists: async (contactId: number) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse([]);
    }
    const response = await api.get(`/contacts/${contactId}/lists`);
    return response.data;
  },

  getListContacts: async (listId: number) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse([]);
    }
    const response = await api.get(`/contacts/lists/${listId}/contacts`);
    return response.data;
  },

  downloadSampleCsv: () => {
    const url = `${API_URL}/api/v1/contacts/sample-csv`;
    window.open(url, '_blank');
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
  getOverview: async (days = 30) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse(mockAnalytics.overview);
    }
    const response = await api.get('/analytics/overview', {
      params: { days },
    });
    return response.data;
  },

  getCampaignPerformance: async (limit = 10, status?: string) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({ campaigns: mockAnalytics.top_campaigns.slice(0, limit) });
    }
    const response = await api.get('/analytics/campaigns/performance', {
      params: { limit, status },
    });
    return response.data;
  },

  getTopCampaigns: async (metric = 'open_rate', limit = 5) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({ campaigns: mockAnalytics.top_campaigns.slice(0, limit) });
    }
    const response = await api.get('/analytics/campaigns/top', {
      params: { metric, limit },
    });
    return response.data;
  },

  getDailyActivity: async (days = 30) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({ activity: mockAnalytics.email_activity_chart.slice(-days) });
    }
    const response = await api.get('/analytics/activity/daily', {
      params: { days },
    });
    return response.data;
  },

  getEventTimeline: async (limit = 50, eventTypes?: string) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({ events: [] });
    }
    const response = await api.get('/analytics/activity/events', {
      params: { limit, event_types: eventTypes },
    });
    return response.data;
  },

  getContactGrowth: async (days = 30) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({ growth: [] });
    }
    const response = await api.get('/analytics/contacts/growth', {
      params: { days },
    });
    return response.data;
  },

  getContactsBreakdown: async () => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        breakdown: { subscribed: 100, unsubscribed: 10, bounced: 5, complained: 2 },
      });
    }
    const response = await api.get('/analytics/contacts/breakdown');
    return response.data;
  },
};

// Templates API
export const templatesApi = {
  getAll: async (page = 1, pageSize = 100, search?: string) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        items: [],
        total: 0,
      });
    }
    const response = await api.get('/templates/', {
      params: { page, page_size: pageSize, search },
    });
    return response.data;
  },

  getById: async (id: number) => {
    if (USE_MOCK_DATA) {
      return mockApiError('Template not found', 404);
    }
    const response = await api.get(`/templates/${id}`);
    return response.data;
  },

  create: async (data: {
    name: string;
    subject: string;
    html_content: string;
    text_content?: string;
    category?: string;
  }) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        id: Date.now(),
        ...data,
        variables: [],
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    }
    const response = await api.post('/templates/', data);
    return response.data;
  },

  update: async (id: number, data: any) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        id,
        ...data,
        updated_at: new Date().toISOString(),
      });
    }
    const response = await api.patch(`/templates/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({ success: true });
    }
    const response = await api.delete(`/templates/${id}`);
    return response.data;
  },

  preview: async (id: number, sampleData?: Record<string, string>) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({ html: '<p>Preview</p>', subject: 'Preview Subject' });
    }
    const response = await api.post(`/templates/${id}/preview`, { sample_data: sampleData });
    return response.data;
  },

  duplicate: async (id: number, newName: string) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        id: Date.now(),
        name: newName,
        created_at: new Date().toISOString(),
      });
    }
    const response = await api.post(`/templates/${id}/duplicate`, { new_name: newName });
    return response.data;
  },
};

// Campaign Execution API (extended from campaignApi)
export const campaignExecutionApi = {
  addRecipients: async (campaignId: number, data: {
    contact_ids?: number[];
    list_ids?: number[];
    select_all?: boolean;
    filter_status?: string;
  }) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        added: 100,
        skipped: 5,
        total_recipients: 100,
      });
    }
    const response = await api.post(`/campaigns/${campaignId}/recipients`, data);
    return response.data;
  },

  getRecipients: async (campaignId: number, skip = 0, limit = 50, status?: string) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        recipients: [],
        total: 0,
      });
    }
    const response = await api.get(`/campaigns/${campaignId}/recipients`, {
      params: { skip, limit, status },
    });
    return response.data;
  },

  send: async (campaignId: number, sendNow = true) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        campaign_id: campaignId,
        status: 'sending',
        message: 'Campaign is being sent',
      });
    }
    const response = await api.post(`/campaigns/${campaignId}/send`, { send_now: sendNow });
    return response.data;
  },

  pause: async (campaignId: number) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({ status: 'paused' });
    }
    const response = await api.post(`/campaigns/${campaignId}/pause`);
    return response.data;
  },

  resume: async (campaignId: number) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({ status: 'sending' });
    }
    const response = await api.post(`/campaigns/${campaignId}/resume`);
    return response.data;
  },

  cancel: async (campaignId: number) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({ status: 'cancelled' });
    }
    const response = await api.post(`/campaigns/${campaignId}/cancel`);
    return response.data;
  },

  getStats: async (campaignId: number) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        sent: 100,
        delivered: 95,
        opened: 45,
        clicked: 20,
        bounced: 5,
        rates: {
          delivery_rate: 95,
          open_rate: 47.4,
          click_rate: 44.4,
        },
      });
    }
    const response = await api.get(`/campaigns/${campaignId}/stats`);
    return response.data;
  },
};

// Contact Fields API
export const contactFieldsApi = {
  getAll: async () => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        items: [
          { id: 1, field_key: 'email', display_name: 'Email', field_type: 'text', is_system_field: true, is_required: true, usage_count: 0, display_order: 0 },
          { id: 2, field_key: 'full_name', display_name: 'Full Name', field_type: 'text', is_system_field: true, is_required: false, usage_count: 0, display_order: 1 },
          { id: 3, field_key: 'company', display_name: 'Company', field_type: 'text', is_system_field: true, is_required: false, usage_count: 0, display_order: 2 },
          { id: 4, field_key: 'phone', display_name: 'Phone', field_type: 'text', is_system_field: true, is_required: false, usage_count: 0, display_order: 3 },
        ],
        total: 4,
      });
    }
    const response = await api.get('/contacts/fields');
    return response.data;
  },

  getById: async (id: number) => {
    if (USE_MOCK_DATA) {
      return mockApiError('Field not found', 404);
    }
    const response = await api.get(`/contacts/fields/${id}`);
    return response.data;
  },

  create: async (data: {
    display_name: string;
    field_key?: string;
    field_type?: string;
    description?: string;
    is_required?: boolean;
    is_unique?: boolean;
    default_value?: string;
    options?: Array<{ value: string; label: string }>;
  }) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        id: Date.now(),
        ...data,
        field_key: data.field_key || data.display_name.toLowerCase().replace(/\s+/g, '_'),
        field_type: data.field_type || 'text',
        is_system_field: false,
        is_required: data.is_required || false,
        is_unique: data.is_unique || false,
        usage_count: 0,
        display_order: 100,
        created_at: new Date().toISOString(),
      });
    }
    const response = await api.post('/contacts/fields', data);
    return response.data;
  },

  update: async (id: number, data: {
    display_name?: string;
    description?: string;
    is_required?: boolean;
    default_value?: string;
    options?: Array<{ value: string; label: string }>;
    display_order?: number;
  }) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        id,
        ...data,
        updated_at: new Date().toISOString(),
      });
    }
    const response = await api.patch(`/contacts/fields/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({ success: true });
    }
    const response = await api.delete(`/contacts/fields/${id}`);
    return response.data;
  },

  reorder: async (fieldIds: number[]) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse([]);
    }
    const response = await api.post('/contacts/fields/reorder', { field_ids: fieldIds });
    return response.data;
  },
};

// Contact Import API
export const importApi = {
  upload: async (file: File) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        import_job_id: Date.now(),
        file_name: file.name,
        columns: ['Email', 'Full Name', 'Company', 'Phone', 'Job Title'],
        preview_rows: [
          { 'Email': 'john@example.com', 'Full Name': 'John Doe', 'Company': 'Acme Inc', 'Phone': '+1234567890', 'Job Title': 'CEO' },
          { 'Email': 'jane@example.com', 'Full Name': 'Jane Smith', 'Company': 'Tech Corp', 'Phone': '+0987654321', 'Job Title': 'CTO' },
        ],
        total_rows: 100,
        suggested_mappings: {
          'email': 'Email',
          'full_name': 'Full Name',
          'company': 'Company',
          'phone': 'Phone',
        },
      });
    }
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/contacts/import/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  start: async (jobId: number, mappings: Array<{
    source_column: string;
    target_field: string;
    create_field?: boolean;
    field_type?: string;
  }>, options?: {
    skip_duplicates?: boolean;
    update_existing?: boolean;
    list_id?: number;
  }) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        id: jobId,
        status: 'processing',
        total_rows: 100,
        processed_rows: 0,
        imported_count: 0,
        updated_count: 0,
        skipped_count: 0,
        failed_count: 0,
        progress_percentage: 0,
        created_at: new Date().toISOString(),
        started_at: new Date().toISOString(),
      });
    }
    const response = await api.post(`/contacts/import/${jobId}/start`, {
      mappings,
      options: options || { skip_duplicates: true },
    });
    return response.data;
  },

  getJob: async (jobId: number) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        id: jobId,
        status: 'completed',
        file_name: 'contacts.xlsx',
        total_rows: 100,
        processed_rows: 100,
        imported_count: 95,
        updated_count: 0,
        skipped_count: 3,
        failed_count: 2,
        progress_percentage: 100,
        errors: [
          { row: 5, email: 'bad@', error: 'Invalid email format' },
          { row: 12, error: 'Missing email' },
        ],
        created_at: new Date(Date.now() - 60000).toISOString(),
        started_at: new Date(Date.now() - 50000).toISOString(),
        completed_at: new Date().toISOString(),
      });
    }
    const response = await api.get(`/contacts/import/${jobId}`);
    return response.data;
  },

  getJobs: async (page = 1, pageSize = 20) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        items: [],
        total: 0,
        page: 1,
        page_size: pageSize,
        total_pages: 0,
      });
    }
    const response = await api.get('/contacts/import', {
      params: { page, page_size: pageSize },
    });
    return response.data;
  },

  cancel: async (jobId: number) => {
    if (USE_MOCK_DATA) {
      return mockApiResponse({
        id: jobId,
        status: 'cancelled',
      });
    }
    const response = await api.post(`/contacts/import/${jobId}/cancel`);
    return response.data;
  },

  downloadSampleExcel: () => {
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    const url = `${API_URL}/api/v1/contacts/import/sample-excel`;
    window.open(url, '_blank');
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
