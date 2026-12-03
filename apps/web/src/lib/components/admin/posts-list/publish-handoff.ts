/** T20 calls takePublishMissing on load and shows T14's requirements panel. */
import { editorialText } from '@fo/shared/ui-text/editorial';

export type Missing = {
  field: keyof typeof editorialText.fields;
  mediaId?: string;
};
const key = (id: string) => `fo:publish-missing:${id}`;

export function savePublishMissing(id: string, missing: Missing[]): void {
  try {
    if (typeof sessionStorage !== 'undefined')
      sessionStorage.setItem(key(id), JSON.stringify(missing));
  } catch {
    // Storage can be disabled or full.
  }
}

export function takePublishMissing(id: string): Missing[] {
  try {
    if (typeof sessionStorage === 'undefined') return [];
    const raw = sessionStorage.getItem(key(id));
    sessionStorage.removeItem(key(id));
    if (!raw) return [];
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value.filter(
      (item): item is Missing =>
        item !== null &&
        typeof item === 'object' &&
        typeof item.field === 'string' &&
        Object.hasOwn(editorialText.fields, item.field) &&
        (item.mediaId === undefined || typeof item.mediaId === 'string'),
    );
  } catch {
    return [];
  }
}
