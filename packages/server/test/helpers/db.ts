import { env } from 'cloudflare:workers';
import { createDb, user, media } from '@fo/db';
import { uuidv7 } from '@fo/shared/ids';
import type { Deps } from '../../src/env';
import { createDeps } from '../../src/http/dependencies';

export function testDeps(overrides: Partial<Deps> = {}): Deps {
  return createDeps({
    db: createDb(env.DB),
    media: env.MEDIA,
    env,
    now: () => new Date(),
    ctx: undefined,
    ...overrides,
  });
}

export async function insertUser(
  overrides: Partial<typeof user.$inferInsert> = {},
) {
  const id = uuidv7();
  const row = {
    id,
    name: 'Persona de prueba',
    email: `${id}@example.test`,
    ...overrides,
  };
  await createDb(env.DB).insert(user).values(row);
  return row;
}

export async function insertMedia(
  overrides: Partial<typeof media.$inferInsert> = {},
) {
  const id = uuidv7();
  const row = {
    id,
    r2Key: `media/${id}.webp`,
    thumbR2Key: `media/${id}_thumb.webp`,
    mimeType: 'image/webp' as const,
    sizeBytes: 12,
    width: 100,
    height: 80,
    ...overrides,
  };
  await createDb(env.DB).insert(media).values(row);
  return row;
}
