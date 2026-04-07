const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8081';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('admin_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    // The backend may return HTML (e.g. default Spring error pages) or JSON.
    // Try JSON first; fall back to the HTTP status text.
    let errorMessage = `Request failed: ${res.status}`;
    try {
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const error = await res.json();
        errorMessage = error.error || error.message || errorMessage;
      }
    } catch {
      // ignore parse failures
    }
    throw new Error(errorMessage);
  }
  // Handle 204 No Content (e.g. DELETE responses)
  if (res.status === 204) return undefined as unknown as T;
  return res.json();
}

// Public API
export const publicApi = {
  getServices: () => request<any[]>('/api/public/services'),
  getProjects: (category?: string) =>
    request<any[]>(`/api/public/projects${category ? `?category=${category}` : ''}`),
  getCaseStudies: () => request<any[]>('/api/public/case-studies'),
  getTestimonials: () => request<any[]>('/api/public/testimonials'),
  getFaqs: () => request<any[]>('/api/public/faqs'),
  getTeam: () => request<any[]>('/api/public/team'),
  getTechStack: () => request<any[]>('/api/public/tech-stack'),
  getHireTalents: () => request<any[]>('/api/public/hire-talents'),
  submitContact: (data: any) =>
    request<any>('/api/public/contact', { method: 'POST', body: JSON.stringify(data) }),
  getSetting: (key: string) => request<any>(`/api/public/settings/${key}`),
};

// Auth API
export const authApi = {
  login: (email: string, password: string) =>
    request<{ token: string; email: string; name: string; role: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: () => request<{ email: string; name: string; role: string }>('/api/auth/me'),
};

// Admin API
export const adminApi = {
  getStats: () => request<any>('/api/admin/stats'),

  // Generic CRUD helpers
  getAll: (resource: string) => request<any[]>(`/api/admin/${resource}`),
  create: (resource: string, data: any) =>
    request<any>(`/api/admin/${resource}`, { method: 'POST', body: JSON.stringify(data) }),
  update: (resource: string, id: number, data: any) =>
    request<any>(`/api/admin/${resource}/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (resource: string, id: number) =>
    request<any>(`/api/admin/${resource}/${id}`, { method: 'DELETE' }),

  // Messages
  getMessages: () => request<any[]>('/api/admin/messages'),
  getUnreadMessages: () => request<any[]>('/api/admin/messages/unread'),
  markMessageRead: (id: number) =>
    request<any>(`/api/admin/messages/${id}/read`, { method: 'PUT' }),
  deleteMessage: (id: number) =>
    request<any>(`/api/admin/messages/${id}`, { method: 'DELETE' }),

  // Settings
  getSettings: () => request<any[]>('/api/admin/settings'),
  updateSetting: (key: string, value: string) =>
    request<any>(`/api/admin/settings/${key}`, { method: 'PUT', body: JSON.stringify({ value }) }),
};
