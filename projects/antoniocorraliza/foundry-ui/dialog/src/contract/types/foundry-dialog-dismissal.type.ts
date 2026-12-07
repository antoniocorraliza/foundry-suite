/** Way a dialog closed without a result: by the user or `dismiss()`, all at once, with the app, or because it cannot be shown on the server. */
export type FoundryDialogDismissal = 'escape' | 'backdrop' | 'dismissCall' | 'closeAll' | 'navigation' | 'destroyed' | 'unavailable';
