/** Texts and tone of a confirmation dialog. */
export interface FoundryConfirmationOptions {
  /** Title, which is also the accessible name of the dialog. */
  readonly title: string;
  readonly message?: string;
  readonly detail?: string;
  /** Text of the confirm button. Without it, the implementation uses its own translatable text. */
  readonly confirmLabel?: string;
  /** Text of the cancel button. Without it, the implementation uses its own translatable text. */
  readonly cancelLabel?: string;
  /** `danger` is for a destructive action: the implementation highlights it and moves the focus to cancel. */
  readonly tone?: 'neutral' | 'danger';
}
