/** Texts and tone of a confirmation dialog. */
export interface FoundryConfirmationOptions {
  /** Title, which is also the accessible name of the dialog. */
  readonly title: string;
  readonly message?: string;
  readonly detail?: string;
  /** Text of the confirm button; without it, the implementation uses its own translatable text. */
  readonly confirmLabel?: string;
  /** Text of the cancel button; without it, the implementation uses its own translatable text. */
  readonly cancelLabel?: string;
  /** `danger` marks a destructive action: the implementation marks it visually and moves the focus to cancel. */
  readonly tone?: 'neutral' | 'danger';
}
