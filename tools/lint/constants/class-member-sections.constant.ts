import type { ClassSection } from '../types/class-section.type.ts';

export const MEMBER_CALL_SECTIONS: Readonly<Record<string, ClassSection>> = {
  inject: 'INJECTORS',
  output: 'EVENT BINDING',
  input: 'DATA BINDING',
  model: 'DATA BINDING',
  signal: 'CONTROL VARIABLES',
  computed: 'DERIVED STATE',
  linkedSignal: 'DERIVED STATE',
  toSignal: 'DERIVED STATE',
  viewChild: 'DERIVED STATE',
  viewChildren: 'DERIVED STATE',
  contentChild: 'DERIVED STATE',
  contentChildren: 'DERIVED STATE',
  effect: 'LIFECYCLE HOOKS',
};
export const LIFECYCLE_HOOK_NAME: RegExp =
  /^ng(?:OnInit|OnChanges|DoCheck|AfterContentInit|AfterContentChecked|AfterViewInit|AfterViewChecked|OnDestroy)$/;
