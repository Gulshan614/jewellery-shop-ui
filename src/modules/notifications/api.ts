import { apiClient } from '@/core/api/client';
import type { CreateNotificationRequest, Notification } from './types';

export const notificationKeys = {
  all: ['notifications'] as const,
  list: () => [...notificationKeys.all, 'list'] as const,
  byType: (type: string) => [...notificationKeys.all, 'type', type] as const,
  byRecipient: (email: string) => [...notificationKeys.all, 'recipient', email] as const,
  detail: (id: number) => [...notificationKeys.all, 'detail', id] as const,
};

/** GET /api/notifications (ADMIN). Plain array; sort newest first in the UI. SALES_STAFF gets 403. */
export async function getNotifications(): Promise<Notification[]> {
  const { data } = await apiClient.get<Notification[]>('/api/notifications');
  return data;
}

/** GET /api/notifications/{id} (ADMIN). */
export async function getNotification(id: number): Promise<Notification> {
  const { data } = await apiClient.get<Notification>(`/api/notifications/${id}`);
  return data;
}

/** GET /api/notifications/type?type= (ADMIN). */
export async function getNotificationsByType(type: string): Promise<Notification[]> {
  const { data } = await apiClient.get<Notification[]>('/api/notifications/type', { params: { type } });
  return data;
}

/** GET /api/notifications/recipient?email= (ADMIN). email must be valid (400 otherwise). */
export async function getNotificationsByRecipient(email: string): Promise<Notification[]> {
  const { data } = await apiClient.get<Notification[]>('/api/notifications/recipient', { params: { email } });
  return data;
}

/** POST /api/notifications (ADMIN) -> 201: manual note. */
export async function createNotification(body: CreateNotificationRequest): Promise<Notification> {
  const { data } = await apiClient.post<Notification>('/api/notifications', body);
  return data;
}
