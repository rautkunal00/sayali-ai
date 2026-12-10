export interface User {
  id: string;
  email: string;
  full_name?: string;
  role: string;
  is_active: boolean;
  is_verified: boolean;
  is_superuser: boolean;
}

export interface Task {
  id: string;
  user_id: string;
  description: string;
  state: string;
  steps: Array<{ step: number; action: string; description: string }>;
  assigned_agent?: string;
  result?: string;
  error?: string;
  requires_approval: boolean;
  priority: number;
  created_at?: string;
  completed_at?: string;
  updated_at?: string;
}

export interface TaskStats {
  total: number;
  completed: number;
  running: number;
  pending: number;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  register: (email: string, password: string, fullName?: string) => Promise<void>;
  sendVerificationOtp: (email: string) => Promise<void>;
  verifyOtp: (email: string, otp: string) => Promise<void>;
  isLoading: boolean;
}

export interface MemoryItem {
  id: string;
  type: string;
  content: string;
  created_at?: string;
  metadata?: Record<string, unknown>;
}