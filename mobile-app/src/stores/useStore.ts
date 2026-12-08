import { create } from 'zustand';
import { Task, DesktopStatus, MemoryItem } from '../types';

interface State {
  tasks: Task[];
  memoryItems: MemoryItem[];
  connected: boolean;
  desktopStatus: DesktopStatus | null;
  addTask: (task: Task) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  removeTask: (id: string) => void;
  setConnected: (connected: boolean) => void;
  setDesktopStatus: (status: DesktopStatus) => void;
  clearTasks: () => void;
  setMemoryItems: (items: MemoryItem[]) => void;
  addMemoryItem: (item: MemoryItem) => void;
  refreshMemory: () => Promise<void>;
}

export const useStore = create<State>((set, get) => ({
  tasks: [],
  memoryItems: [],
  connected: false,
  desktopStatus: null,
  
  addTask: (task) => set((state) => ({
    tasks: [task, ...state.tasks]
  })),
  
  updateTask: (id, updates) => set((state) => ({
    tasks: state.tasks.map((task) =>
      task.id === id ? { ...task, ...updates } : task
    )
  })),
  
  removeTask: (id) => set((state) => ({
    tasks: state.tasks.filter((task) => task.id !== id)
  })),
  
  setConnected: (connected) => set({ connected }),
  
  setDesktopStatus: (status) => set({ desktopStatus: status }),
  
  clearTasks: () => set({ tasks: [] }),
  
  setMemoryItems: (items) => set({ memoryItems: items }),
  
  addMemoryItem: (item) => set((state) => ({
    memoryItems: [item, ...state.memoryItems]
  })),

  refreshMemory: async () => {
    // TODO: Fetch from API
    // const response = await fetch(`${API_BASE_URL}/memory`);
    // const items = await response.json();
    // set({ memoryItems: items });
  },
}));