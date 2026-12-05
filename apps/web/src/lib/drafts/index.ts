/** Respaldo por usuario y recurso. El consumidor selecciona uno a uno solo campos de
 * contenido; nunca debe pasar el formulario entero ni datos sensibles. */
const prefix = 'fo:draft:';
const defaultTtl = 7 * 24 * 60 * 60 * 1000;

export function draftKey(userId: string, resourceKey: string): string {
  return `${prefix}${encodeURIComponent(userId)}:${encodeURIComponent(resourceKey)}`;
}

export type DraftContent = Record<
  string,
  string | number | boolean | null | string[]
>;
const sensitiveKey = /pass|token|secret|totp|code|otp/i;

type Draft<T> = { value: T; expiresAt: number };
export type DraftResult = 'saved' | 'quota' | 'unavailable';

export function saveDraft(
  userId: string,
  resourceKey: string,
  value: DraftContent,
  ttl = defaultTtl,
): DraftResult {
  try {
    const safe = Object.fromEntries(
      Object.entries(value).filter(([key]) => !sensitiveKey.test(key)),
    );
    const draft: Draft<DraftContent> = {
      value: safe,
      expiresAt: Date.now() + ttl,
    };
    window.localStorage.setItem(
      draftKey(userId, resourceKey),
      JSON.stringify(draft),
    );
    return 'saved';
  } catch (error) {
    return error instanceof DOMException && error.name === 'QuotaExceededError'
      ? 'quota'
      : 'unavailable';
  }
}

export function readDraft<T extends DraftContent>(
  userId: string,
  resourceKey: string,
): T | null {
  try {
    const key = draftKey(userId, resourceKey);
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const draft: unknown = JSON.parse(raw);
    if (
      typeof draft !== 'object' ||
      draft === null ||
      !('expiresAt' in draft) ||
      typeof draft.expiresAt !== 'number' ||
      !('value' in draft)
    )
      return null;
    if (draft.expiresAt <= Date.now()) {
      window.localStorage.removeItem(key);
      return null;
    }
    return draft.value as T;
  } catch {
    return null;
  }
}

export function removeDraft(userId: string, resourceKey: string): void {
  try {
    window.localStorage.removeItem(draftKey(userId, resourceKey));
  } catch {
    /* Almacenamiento no disponible. */
  }
}

/** Notifica cambios de otra pestaña; devuelve la función para dejar de escuchar. */
export function watchDraft(
  userId: string,
  resourceKey: string,
  onChange: () => void,
): () => void {
  const key = draftKey(userId, resourceKey);
  const listener = (event: StorageEvent) => {
    if (event.key === key || event.key === null) onChange();
  };
  window.addEventListener('storage', listener);
  return () => window.removeEventListener('storage', listener);
}
