/**
 * PR5 12 Smart Rename Modal
 * Pattern {date}_{tag}_{duration}_{orig} with collision-safe numbering (_2, _3) and live preview before saving/copying to exports/
 * Example: 20241229_beach_5s_VID_101.mp4
 */
export type RenameInput = {
  dateTaken?: string | null;
  tag?: string | null;
  durationMs: number;
  orig: string; // e.g. VID_20241229_101530.mp4
};

export function durationLabel(ms: number): string {
  if (ms < 5000) return '5s';
  if (ms <= 15000) return '15s';
  return 'long';
}

export function formatDateForName(dateTaken?: string | null): string {
  if (!dateTaken) return 'nodate';
  // Expect YYYYMMDD or ISO
  const digits = dateTaken.replace(/\D/g, '').slice(0, 8);
  return digits.length === 8 ? digits : 'nodate';
}

export function sanitizeTag(tag?: string | null): string {
  if (!tag) return 'notag';
  return tag.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'notag';
}

export function buildPreviewName(input: RenameInput): string {
  const date = formatDateForName(input.dateTaken);
  const tag = sanitizeTag(input.tag);
  const dur = durationLabel(input.durationMs);
  const origBase = input.orig.replace(/\.[^.]+$/, '');
  const ext = input.orig.includes('.') ? input.orig.split('.').pop() : 'mp4';
  return `${date}_${tag}_${dur}_${origBase}.${ext}`;
}

/**
 * Collision-safe numbering: if exports/ already has same name, append _2, _3
 */
export function resolveCollision(desired: string, existing: Set<string>): string {
  if (!existing.has(desired)) return desired;
  const dot = desired.lastIndexOf('.');
  const base = dot >= 0 ? desired.slice(0, dot) : desired;
  const ext = dot >= 0 ? desired.slice(dot) : '';
  let n = 2;
  while (true) {
    const candidate = `${base}_${n}${ext}`;
    if (!existing.has(candidate)) return candidate;
    n++;
    if (n > 999) break;
  }
  return desired;
}

/**
 * Full export path: exports/<resolvedName> under Directory.Data/exports/
 */
export function exportPathFor(name: string): string {
  return `exports/${name}`;
}

export const RENAME_PATTERN = '{date}_{tag}_{duration}_{orig}';
