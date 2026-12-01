import { hc } from 'hono/client';
import type { AppType } from '@fo/server';
import { errorEnvelopeSchema } from '@fo/shared/errors';
import { authErrorText } from '@fo/shared/ui-text/auth';
import { errorsText } from '@fo/shared/ui-text/errors';
import { createAuthClient } from 'better-auth/svelte';
import { twoFactorClient } from 'better-auth/client/plugins';
import { z } from 'zod';

export const createApi = (fetcher: typeof fetch) =>
  hc<AppType>('/', { fetch: fetcher });
export const createAuth = () =>
  createAuthClient({ plugins: [twoFactorClient()] });

const authError = z.object({
  code: z.string(),
  message: z.string().optional(),
});
export type ApiFailure =
  | {
      kind: 'api';
      code: string;
      message: string;
      details: unknown;
      status: number;
    }
  | { kind: 'auth'; code: string; message: string; status: number }
  | { kind: 'rate-limited'; retryAfterSeconds: number }
  | { kind: 'session-expired' }
  | { kind: 'gate'; code: 'TWO_FACTOR_REQUIRED' | 'PASSWORD_CHANGE_REQUIRED' }
  | { kind: 'network' }
  | { kind: 'unexpected'; requestId: string | null };

export async function call<T>(
  promise: Promise<{
    ok: boolean;
    status: number;
    headers: Headers;
    json(): Promise<T>;
  }>,
): Promise<{ ok: true; data: T } | { ok: false; error: ApiFailure }> {
  let response;
  try {
    response = await promise;
  } catch {
    return { ok: false, error: { kind: 'network' } };
  }
  if (response.ok) {
    if (response.status === 204) return { ok: true, data: undefined as T };
    try {
      const data = await response.json();
      return { ok: true, data };
    } catch {
      return {
        ok: false,
        error: {
          kind: 'unexpected',
          requestId: response.headers.get('x-request-id'),
        },
      };
    }
  }
  const body: unknown = await response.json().catch(() => undefined);
  return mapFailure(response.status, response.headers, body);
}

export async function callAuth<T>(
  request: (options: {
    onResponse: (context: { response: Response }) => void;
  }) => Promise<
    | { data: T; error: null }
    | { data: null; error: { status: number; code?: string | undefined } }
  >,
): Promise<{ ok: true; data: T } | { ok: false; error: ApiFailure }> {
  try {
    let headers = new Headers();
    const result = await request({
      onResponse: ({ response }) => {
        headers = response.headers;
      },
    });
    if (result.error)
      return mapFailure(result.error.status, headers, result.error);
    return { ok: true, data: result.data };
  } catch {
    return { ok: false, error: { kind: 'network' } };
  }
}

export function mapFailure(
  status: number,
  headers: Headers,
  body: unknown,
): { ok: false; error: ApiFailure } {
  if (status === 429) {
    const seconds = Number(headers.get('x-retry-after'));
    return {
      ok: false,
      error: {
        kind: 'rate-limited',
        retryAfterSeconds:
          Number.isFinite(seconds) && seconds > 0 ? seconds : 60,
      },
    };
  }
  const api = errorEnvelopeSchema.safeParse(body);
  if (api.success) {
    const { code, message, details } = api.data.error;
    if (code === 'UNAUTHENTICATED')
      return { ok: false, error: { kind: 'session-expired' } };
    if (code === 'TWO_FACTOR_REQUIRED' || code === 'PASSWORD_CHANGE_REQUIRED') {
      if (typeof window !== 'undefined')
        window.dispatchEvent(new Event('fo:session-gate'));
      return { ok: false, error: { kind: 'gate', code } };
    }
    return {
      ok: false,
      error: { kind: 'api', code, message, details, status },
    };
  }
  const auth = authError.safeParse(body);
  if (auth.success) {
    const code = auth.data.code;
    const key = code.startsWith('TOO_MANY_ATTEMPTS')
      ? 'TOO_MANY_ATTEMPTS'
      : code;
    if (status === 401 && !Object.hasOwn(authErrorText, key))
      return { ok: false, error: { kind: 'session-expired' } };
    const message = Object.hasOwn(authErrorText, key)
      ? authErrorText[key as keyof typeof authErrorText]
      : authErrorText.generic;
    return {
      ok: false,
      error: { kind: 'auth', code, message, status },
    };
  }
  if (status === 401) return { ok: false, error: { kind: 'session-expired' } };
  return {
    ok: false,
    error: {
      kind: 'unexpected',
      requestId: headers.get('x-request-id'),
    },
  };
}

export function fieldErrors(
  details: unknown,
  message: string = errorsText.unexpected,
): Record<string, string> {
  const result: Record<string, string> = {};
  const issue = z.object({
    path: z
      .union([z.string(), z.array(z.union([z.string(), z.number()]))])
      .optional(),
    message: z.string(),
  });
  if (Array.isArray(details)) {
    for (const item of details) {
      const parsed = issue.safeParse(item);
      if (parsed.success && parsed.data.path !== undefined)
        result[
          Array.isArray(parsed.data.path)
            ? parsed.data.path.join('.')
            : parsed.data.path
        ] = parsed.data.message;
    }
  } else if (details && typeof details === 'object' && 'fields' in details) {
    if (Array.isArray(details.fields)) {
      for (const field of details.fields)
        if (typeof field === 'string') result[field] = message;
      return result;
    }
    const fields = z
      .record(z.string(), z.union([z.string(), z.array(z.string())]))
      .safeParse(details.fields);
    if (fields.success)
      for (const [key, value] of Object.entries(fields.data)) {
        const message = Array.isArray(value) ? value[0] : value;
        if (message) result[key] = message;
      }
  }
  return result;
}

export function mediaErrors(details: unknown): string[] {
  const parsed = z.object({ mediaIds: z.array(z.string()) }).safeParse(details);
  return parsed.success ? parsed.data.mediaIds : [];
}

export function missingRequirements(details: unknown) {
  const parsed = z
    .object({
      missing: z.array(
        z.object({ field: z.string(), mediaId: z.string().optional() }),
      ),
    })
    .safeParse(details);
  return parsed.success ? parsed.data.missing : [];
}
export { errorsText };
