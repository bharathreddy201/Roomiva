import api from './api';
import type { Notification as AppNotification, PaginatedResponse } from '../types';

interface NotificationListResponse extends PaginatedResponse<AppNotification> {
  unreadCount: number;
}

export const notificationService = {
  async list(params?: Record<string, string>): Promise<NotificationListResponse> {
    const { data } = await api.get('/notifications', { params });
    return data;
  },

  async markAsRead(id: string): Promise<void> {
    await api.put(`/notifications/${id}/read`);
  },

  async markAllRead(): Promise<void> {
    await api.put('/notifications/read-all');
  },
};
