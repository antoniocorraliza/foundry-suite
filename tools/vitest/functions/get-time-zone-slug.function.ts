export function getTimeZoneSlug(timeZone: string): string {
  return timeZone.replaceAll('/', '-');
}
