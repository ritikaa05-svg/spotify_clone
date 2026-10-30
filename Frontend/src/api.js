// The UI currently uses local sample data. These functions define the backend
// boundary so replacing the sample data does not require changing components.
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, { credentials: 'include', headers: { 'Content-Type': 'application/json', ...options.headers }, ...options });
  const body = await response.json();
  if (!response.ok) throw new Error(body.message || 'Something went wrong');
  return body;
}

export const authApi = {
  login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (details) => request('/auth/register', { method: 'POST', body: JSON.stringify(details) }),
};

export const musicApi = {
  getAll: () => request('/music'),
};
