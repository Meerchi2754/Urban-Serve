import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  timestamp: number;
}

interface UIState {
  sidebarCollapsed: boolean;
  activeNotifications: Notification[];
}

// Load sidebar state from localStorage
const loadSidebarState = (): boolean => {
  try {
    const saved = localStorage.getItem('sidebarCollapsed');
    return saved ? JSON.parse(saved) : false;
  } catch {
    return false;
  }
};

const initialState: UIState = {
  sidebarCollapsed: loadSidebarState(),
  activeNotifications: [],
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
      localStorage.setItem('sidebarCollapsed', JSON.stringify(state.sidebarCollapsed));
    },
    setSidebarCollapsed: (state, action: PayloadAction<boolean>) => {
      state.sidebarCollapsed = action.payload;
      localStorage.setItem('sidebarCollapsed', JSON.stringify(action.payload));
    },
    addNotification: (state, action: PayloadAction<Omit<Notification, 'id' | 'timestamp'>>) => {
      const notification: Notification = {
        ...action.payload,
        id: `${Date.now()}-${Math.random()}`,
        timestamp: Date.now(),
      };
      state.activeNotifications.push(notification);
    },
    removeNotification: (state, action: PayloadAction<string>) => {
      state.activeNotifications = state.activeNotifications.filter(
        (notification) => notification.id !== action.payload
      );
    },
    setActiveNotifications: (state, action: PayloadAction<Notification[]>) => {
      state.activeNotifications = action.payload;
    },
    clearAllNotifications: (state) => {
      state.activeNotifications = [];
    },
  },
});

export const {
  toggleSidebar,
  setSidebarCollapsed,
  addNotification,
  removeNotification,
  setActiveNotifications,
  clearAllNotifications,
} = uiSlice.actions;

export default uiSlice.reducer;
