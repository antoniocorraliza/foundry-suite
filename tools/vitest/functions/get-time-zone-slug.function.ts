// No slashes in project names
export function getTimeZoneSlug(timeZone: string): string {
  return timeZone.replaceAll('/', '-');
}
