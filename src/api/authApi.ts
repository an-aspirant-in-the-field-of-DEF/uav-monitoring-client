import axiosInstance from './axios';

interface AuthResponse {
  token: string;
  expiresAt: string;
}

export async function login(username: string, password: string): Promise<string> {
  const res = await axiosInstance.post<AuthResponse>('/api/auth/login', { username, password });
  return res.data.token;
}

export function logout(): void {
  localStorage.removeItem('jwt_token');
  window.location.href = '/login';
}
