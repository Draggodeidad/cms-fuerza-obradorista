import { describe, expect, it } from 'vitest';
import { rerenderPostsSchema } from '../src/schemas/posts';
import { rerenderSettingsSchema } from '../src/schemas/settings';
import { staleContentSchema } from '../src/schemas/media';
import { ERROR_MESSAGES, createErrorEnvelope } from '../src/errors';
import { uuidv7 } from '../src/ids';

describe('explicit rerender contracts', () => {
  it('accepts one through fifty unique UUIDs and rejects invalid, duplicate, HTML or extra inputs', () => {
    for (const count of [1, 50])
      expect(
        rerenderPostsSchema.safeParse({
          ids: Array.from({ length: count }, () => uuidv7()),
        }).success,
      ).toBe(true);
    const id = uuidv7();
    for (const body of [
      {},
      { ids: [] },
      { ids: Array.from({ length: 51 }, () => uuidv7()) },
      { ids: [id, id] },
      { ids: ['bad'] },
      { ids: [id], contentHtml: '' },
      { ids: [id], contentJson: {} },
    ])
      expect(rerenderPostsSchema.safeParse(body).success).toBe(false);
  });
  it('settings accepts only an empty object', () => {
    expect(rerenderSettingsSchema.parse({})).toEqual({});
    for (const body of [
      null,
      [],
      undefined,
      { updatedAt: 'old' },
      { contentHtml: '' },
    ])
      expect(rerenderSettingsSchema.safeParse(body).success).toBe(false);
  });
  it('limits stale types to bodies and keeps the exact conflict message', () => {
    for (const type of [
      'post_content',
      'settings_about_content',
      'settings_privacy_content',
    ])
      expect(
        staleContentSchema.safeParse({ type, id: '1', title: 'Documento' })
          .success,
      ).toBe(true);
    for (const type of [
      'post_cover',
      'album_photo',
      'settings_hero',
      'settings_og',
    ])
      expect(
        staleContentSchema.safeParse({ type, id: '1', title: 'Documento' })
          .success,
      ).toBe(false);
    expect(ERROR_MESSAGES.EDIT_CONFLICT).toBe(
      'Este contenido cambió por otra persona o por una actualización automática. Recarga antes de guardar.',
    );
    expect(createErrorEnvelope('EDIT_CONFLICT').error.message).toBe(
      ERROR_MESSAGES.EDIT_CONFLICT,
    );
  });
});
