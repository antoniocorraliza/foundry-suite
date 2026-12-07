import type { FoundryDialogDismissal } from './foundry-dialog-dismissal.type';

/** End of a dialog, which tells a result apart from a close without a result. */
export type FoundryDialogOutcome<Result> =
  { readonly kind: 'closed'; readonly result: Result } | { readonly kind: 'dismissed'; readonly dismissedBy: FoundryDialogDismissal };
