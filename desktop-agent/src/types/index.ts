export interface DesktopAgentConfig {
  apiUrl: string;
  wsUrl: string;
  refreshInterval: number;
  screenshotInterval: number;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
}

export interface SystemInfo {
  os: string;
  arch: string;
  uptime: number;
  memory: {
    total: number;
    free: number;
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
}

export interface Screenshot {
  dataUrl: string;
  timestamp: number;
  path?: string;
}