import { api } from './api';
import { ApiSuccess, User, UserRole } from '../types';

export interface AuthResponseData {
  user: User;
  token: string;
}

export async function registerRequest(
  name: string,
  email: string,
  password: string,
  role: UserRole
): Promise<AuthResponseData> {
  const res = await api.post<ApiSuccess<AuthResponseData>>('/auth/register', {
    name, email, password, role
  });
  return res.data.data;
}

export async function loginRequest(email: string, password: string): Promise<AuthResponseData> {
  const res = await api.post<ApiSuccess<AuthResponseData>>('/auth/login', { email, password });
  return res.data.data;
}

export async function getProfileRequest(): Promise<User> {
  const res = await api.get<ApiSuccess<{ user: User }>>('/auth/me');
  return res.data.data.user;
}
