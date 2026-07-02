import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

export interface AppNotification {
  id: string;
  message: string;
  timestamp: string;
  read: boolean;
}

interface NotificationState {
  items: AppNotification[];
}

const initialState: NotificationState = { items: [] };

const notificationSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    addNotification(state, action: PayloadAction<Omit<AppNotification, "id" | "read">>) {
      state.items.unshift({
        ...action.payload,
        id: Date.now().toString(),
        read: false,
      });
      // keep max 50
      if (state.items.length > 50) state.items = state.items.slice(0, 50);
    },
    markAllRead(state) {
      state.items.forEach((n) => (n.read = true));
    },
    clearAll(state) {
      state.items = [];
    },
  },
});

export const { addNotification, markAllRead, clearAll } = notificationSlice.actions;
export default notificationSlice.reducer;
