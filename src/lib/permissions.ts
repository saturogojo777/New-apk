export type PermissionState = 'prompt' | 'granted' | 'denied' | 'unavailable';

/**
 * Permission helpers per PR1 spec:
 * - API 33+ (Android 13): READ_MEDIA_VIDEO
 * - API 32- : READ_EXTERNAL_STORAGE
 * - Never MANAGE_EXTERNAL_STORAGE
 * - SAF ACTION_OPEN_DOCUMENT_TREE for non-MediaStore trees
 *
 * In browser/sandbox this always returns 'unavailable' and UI shows mock data.
 */
export async function checkVideoPermission(): Promise<PermissionState> {
  // In web/sandbox there is no native permission
  if (typeof window === 'undefined') return 'unavailable';
  // Capacitor native check would go via custom plugin or Permissions API
  // For PR1 we treat web as prompt -> show education sheet
  return 'prompt';
}
