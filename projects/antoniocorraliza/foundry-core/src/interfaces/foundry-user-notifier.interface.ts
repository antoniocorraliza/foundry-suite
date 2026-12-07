import type { FoundryUserNotification } from '../contract/interfaces/foundry-user-notification.interface';

/** Port that shows notifications to the user. */
export interface FoundryUserNotifier {
  /** Shows a notification and returns at once. It never throws. */
  notify(notification: FoundryUserNotification): void;
}
