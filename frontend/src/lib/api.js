const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

async function apiRequest(endpoint, options = {}) {
  const { body, headers, ...rest } = options;

  const response = await fetch(`${API_URL}${endpoint}`, {
    credentials: 'include',
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    ...rest,
  });

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  }

  if (!response.ok) {
    const error = new Error(data?.message || 'Something went wrong. Please try again.');
    error.status = response.status;
    throw error;
  }

  return data;
}

export const authApi = {
  register: (payload) =>
    apiRequest('/auth/register', { method: 'POST', body: payload }),
  login: (payload) =>
    apiRequest('/auth/login', { method: 'POST', body: payload }),
  logout: () =>
    apiRequest('/auth/logout', { method: 'POST' }),
  me: () =>
    apiRequest('/auth/me', { method: 'GET' }),
  resetPassword: (payload) =>
    apiRequest('/auth/reset-password', { method: 'PUT', body: payload }),
};

export const notesApi = {
  getAll: () =>
    apiRequest('/notes', { method: 'GET' }),
  create: (payload) =>
    apiRequest('/notes', { method: 'POST', body: payload }),
  update: (id, payload) =>
    apiRequest(`/notes/${id}`, { method: 'PUT', body: payload }),
  remove: (id) =>
    apiRequest(`/notes/${id}`, { method: 'DELETE' }),
};
