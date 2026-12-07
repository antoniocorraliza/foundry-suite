import type { WeekInfo } from './week-info.interface.ts';

// Node 22 only has weekInfo; newer engines have getWeekInfo()
export interface LocaleWithWeekInfo {
  readonly weekInfo?: WeekInfo;
  readonly getWeekInfo?: () => WeekInfo;
}
