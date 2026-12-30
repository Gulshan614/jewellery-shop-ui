/** DTOs for /api/notifications (ADMIN; docs/BACKEND-API-REFERENCE.md, section 16). */
import type { LocalDateTime } from '@/core/types/common';
import type { NotificationStatus } from '@/core/types/enums';

export interface Notification {
  id: number;
  /** Kafka event id; null for manual notifications. */
  eventId: string | null;
  recipient: string;
  /** ORDER_CONFIRMED, ORDER_CANCELLED, LOW_STOCK, or any type given in a manual POST. */
  type: string;
  message: string;
  /** Stays CREATED today: email sending is switched off. */
  status: NotificationStatus;
  attemptCount: number;
  lastError: string | null;
  nextAttemptAt: LocalDateTime | null;
  sentAt: LocalDateTime | null;
  createdAt: LocalDateTime;
}

/** POST /api/notifications: a manual note. recipient = email, type <= 50, message <= 1000. */
export interface CreateNotificationRequest {
  recipient: string;
  type: string;
  message: string;
}
