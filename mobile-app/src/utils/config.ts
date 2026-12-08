export interface User {
  id: string;
  email: string;
  name?: string;
  createdAt?: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export const API_BASE_URL = process.env.EXPO_API_URL || 'http://localhost:8000';
export const WS_URL = process.env.EXPO_WS_URL || 'http://localhost:8000';
export const TOKEN_STORAGE_KEY = '@sayali_tokens';
export const USER_STORAGE_KEY = '@sayali_user';