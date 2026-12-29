/**
 * Share via Capacitor Share plugin — content:// with FLAG_GRANT_READ_URI_PERMISSION
 * PR5 will wire to CapCut/VN. For PR1 this is a stub that checks availability.
 */
export async function canShare(): Promise<boolean> {
  return typeof navigator !== 'undefined' && 'share' in navigator;
}
