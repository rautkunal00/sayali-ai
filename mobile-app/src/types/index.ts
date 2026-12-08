export interface SystemInfo {
  os: string;
  arch: string;
  uptime: number;
  memory: {
    total: number;
    free: number;
    used: number;
  };
  cpu: {
    cores: number;
    usage: number;
  };
}

export interface DesktopStatus {
  connected: boolean;
  lastPing: number;
  tasksCompleted: number;
  tasksRunning: number;
  systemLoad: number;
  systemInfo?: SystemInfo;
}

export interface Task {
  id: string;
  name: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'approved' | 'canceled';
  type: string;
  description?: string;
  input?: string;
  output?: string;
  priority?: 'low' | 'medium' | 'high' | 'critical';
  requiresApproval?: boolean;
  createdAt?: string;
  updatedAt?: string;
  agentId?: string;
}

export interface MemoryItem {
  id: string;
  userId: string;
  content: string;
  embedding?: number[];
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}