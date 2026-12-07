import type { FoundryNotificationSeverity } from '../types/foundry-notification-severity.type';

/** Notification for the user, with every text in plain text. */
export interface FoundryUserNotification {
  readonly severity: FoundryNotificationSeverity;
  /** Short and on one line. An empty text shows no title. */
  readonly title: string;
  /** Plain text whose line breaks are shown as line breaks. */
  readonly message: string;
  /** Time on screen: `undefined` uses the default of the implementation, and `null` keeps it until the user closes it. */
  readonly durationInMilliseconds?: number | null;
}
