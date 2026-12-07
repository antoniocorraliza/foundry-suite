import type { FoundryNotificationSeverity, FoundryUserNotification, FoundryUserNotifier } from '@antoniocorraliza/foundry-core';
import type {
  FoundryNotificationSeverity as UiNotificationSeverity,
  FoundryUserNotification as UiUserNotification,
} from '@antoniocorraliza/foundry-ui/notification';
import { expectType } from './functions/expect-type.function';
import type { Equal } from './types/equal.type';

interface NotificationServiceStandIn {
  notify(notification: UiUserNotification): void;
  dismissAll(): void;
}

declare const ui: NotificationServiceStandIn;
const port: FoundryUserNotifier = ui;

expectType<Equal<FoundryNotificationSeverity, UiNotificationSeverity>>();
expectType<Equal<FoundryUserNotification, UiUserNotification>>();
expectType<Equal<Parameters<typeof ui.notify>, Parameters<FoundryUserNotifier['notify']>>>();
expectType<Equal<FoundryNotificationSeverity, 'success' | 'error' | 'warning' | 'info'>>();

port.notify({ severity: 'success', title: '', message: 'Saved' });
port.notify({ severity: 'error', title: 'Error', message: 'The server did not answer', durationInMilliseconds: null });
port.notify({ severity: 'info', title: '', message: 'Copied', durationInMilliseconds: 2000 });

// @ts-expect-error a severity that is not in the list
port.notify({ severity: 'fatal', title: '', message: '' });
// @ts-expect-error the message is required
port.notify({ severity: 'info', title: '' });
// @ts-expect-error notify returns nothing
port.notify({ severity: 'info', title: '', message: '' }).then();
