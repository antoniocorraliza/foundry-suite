/** Why a dialog closed without a result: the user, `dismiss()`, `closeAll()`, a navigation, the destroyed app, or a server that cannot show it. */
export type FoundryDialogDismissal = 'escape' | 'backdrop' | 'dismissCall' | 'closeAll' | 'navigation' | 'destroyed' | 'unavailable';
