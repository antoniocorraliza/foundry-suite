import type { ClassSection } from '../types/class-section.type.ts';

/** Section that a kind of class member belongs to, with how the problem names the member. */
export interface MemberSection {
  readonly label: string;
  readonly section: ClassSection;
}
