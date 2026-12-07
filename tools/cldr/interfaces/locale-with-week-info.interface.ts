import type { WeekInfo } from './week-info.interface.ts';

// weekInfo in Node 22, getWeekInfo() in newer engines
export interface LocaleWithWeekInfo {
  readonly weekInfo?: WeekInfo;
  readonly getWeekInfo?: () => WeekInfo;
}
