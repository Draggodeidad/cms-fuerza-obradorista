import { env } from 'cloudflare:workers';
import {
  createDb,
  account,
  session,
  twoFactor,
  verification,
  rateLimit,
  auditLog,
} from '@fo/db';
import { LOGIN_RATE_LIMIT_ATTEMPTS } from '@fo/shared/limits';
import { describe, expect, it, vi } from 'vitest';
import { request } from '../helpers/request';
import { publicFixtures } from '../public/fixtures';

const db = createDb(env.DB);
const email = 'deploy-smoke@invalid';
const ip = '192.0.2.204';
const key = `${ip}|/sign-in/email`;
const unchangedTables = [
  'category',
  'post',
  'post_slug_redirect',
  'album',
  'album_photo',
  'media',
  'social_link',
  'site_settings',
  'user',
  'account',
  'session',
  'two_factor',
  'verification',
] as const;

async function snapshot() {
  const result: Record<string, Record<string, unknown>[]> = {};
  for (const table of unchangedTables) {
    // Identifiers come exclusively from the fixed table list above.
    const rows = await env.DB.prepare(`SELECT * FROM "${table}"`).all();
    result[table] = rows.results.sort((a, b) =>
      JSON.stringify(a).localeCompare(JSON.stringify(b)),
    );
  }
  return result;
}

async function fixtures(count: number | null, expired: boolean) {
  const { author } = await publicFixtures();
  // Populate auth tables so the comparison also detects changes to existing rows.
  await db.insert(account).values({
    id: `${author.id}-account`,
    userId: author.id,
    accountId: author.id,
    providerId: 'credential',
    password: 'TEST_ONLY_NOT_A_REAL_HASH',
  });
  await db.insert(session).values({
    id: `${author.id}-session`,
    userId: author.id,
    token: `TEST_ONLY_${author.id}`,
    expiresAt: new Date(Date.now() + 86_400_000),
  });
  await db.insert(twoFactor).values({
    id: `${author.id}-factor`,
    userId: author.id,
    secret: 'TEST_ONLY_NOT_A_REAL_SECRET',
    backupCodes: 'TEST_ONLY_NOT_REAL_CODES',
  });
  await db.insert(verification).values({
    id: `${author.id}-verification`,
    identifier: 'TEST_ONLY_identifier',
    value: 'TEST_ONLY_value',
    expiresAt: new Date(Date.now() + 86_400_000),
  });
  await db.insert(auditLog).values({
    id: `${author.id}-existing-audit`,
    action: 'create',
    entityType: 'post',
    userId: author.id,
    userEmail: author.email,
    entityId: 'public-post-0',
  });
  await db.delete(rateLimit);
  const now = Date.now();
  await db.insert(rateLimit).values([
    {
      id: 'smoke-other-counter',
      key: '192.0.2.205|/sign-in/email',
      count: 2,
      lastRequest: now,
    },
    {
      id: 'smoke-expired-counter',
      key: '192.0.2.206|/sign-in/email',
      count: 3,
      lastRequest: now - 86_400_000,
    },
    ...(count === null
      ? []
      : [
          {
            id: 'smoke-counter',
            key,
            count,
            lastRequest: now - (expired ? 86_400_000 : 0),
          },
        ]),
  ]);
}

describe('deploy smoke CA-6 / U-9 with real Hono and migrated D1', () => {
  const cases = [
    { name: 'fresh counter', count: null, expired: false, status: 400 },
    { name: 'existing counter', count: 1, expired: false, status: 400 },
    {
      name: 'saturated counter',
      count: LOGIN_RATE_LIMIT_ATTEMPTS,
      expired: false,
      status: 429,
    },
    {
      name: 'expired window and pruning',
      count: LOGIN_RATE_LIMIT_ATTEMPTS,
      expired: true,
      status: 400,
    },
  ] as const;

  for (const scenario of cases) {
    it(`${scenario.name}: one login_failed and only normal rate_limit effects`, async () => {
      await fixtures(scenario.count, scenario.expired);
      const before = await snapshot();
      // Every protected table is populated; no vacuous empty-table comparisons.
      for (const table of unchangedTables)
        expect(before[table]?.length, table).toBeGreaterThan(0);
      const auditBefore = await db.select().from(auditLog).orderBy(auditLog.id);
      const ratesBefore = await db.select().from(rateLimit);
      const start = Date.now();
      // No captcha token means no siteverify request should occur at all.
      const network = vi
        .spyOn(globalThis, 'fetch')
        .mockRejectedValue(new Error('Unexpected external request'));
      let response: Response;
      try {
        // Match the deploy smoke payload/headers, with only a trusted fixture IP
        // added to exercise both counter branches without repeated POSTs.
        response = await request('/api/auth/sign-in/email', {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            origin: new URL(env.BETTER_AUTH_URL).origin,
            'cf-connecting-ip': ip,
          },
          body: '{"email":"deploy-smoke@invalid"}',
        });
        expect(network).not.toHaveBeenCalled();
      } finally {
        network.mockRestore();
      }
      expect(response.status).toBe(scenario.status);
      expect(response.headers.get('set-cookie')).toBeNull();
      if (scenario.status === 400) {
        expect(await response.json()).toEqual({
          code: 'MISSING_RESPONSE',
          message: 'Missing CAPTCHA response',
        });
      } else {
        expect(Number(response.headers.get('x-retry-after'))).toBeGreaterThan(
          0,
        );
      }
      // noindex belongs to T02 and is deliberately not required here.
      expect(await snapshot()).toEqual(before);
      const auditAfter = await db.select().from(auditLog).orderBy(auditLog.id);
      const existingIds = new Set(auditBefore.map((row) => row.id));
      expect(auditAfter.filter((row) => existingIds.has(row.id))).toEqual(
        auditBefore,
      );
      const added = auditAfter.filter((row) => !existingIds.has(row.id));
      expect(added).toHaveLength(1);
      expect(added[0]).toMatchObject({
        userId: null,
        userEmail: email,
        action: 'login_failed',
        entityType: 'session',
        entityId: null,
        metadata: null,
        ipAddress: ip,
      });
      const ratesAfter = await db.select().from(rateLimit);
      const counter = ratesAfter.find((row) => row.key === key);
      expect(counter).toBeDefined();
      expect(counter!.count).toBe(
        scenario.status === 429
          ? LOGIN_RATE_LIMIT_ATTEMPTS
          : scenario.expired
            ? 1
            : (scenario.count ?? 0) + 1,
      );
      if (scenario.status === 429) {
        expect(counter).toEqual(ratesBefore.find((row) => row.key === key));
      } else {
        expect(counter!.lastRequest).toBeGreaterThanOrEqual(start);
        expect(counter!.lastRequest).toBeLessThanOrEqual(Date.now());
      }
      // All unrelated live counters are unchanged. U-9 also permits expired
      // counter pruning when a window resets; assert that branch explicitly.
      expect(ratesAfter.filter((row) => row.key !== key)).toEqual(
        ratesBefore.filter(
          (row) =>
            row.key !== key &&
            !(scenario.expired && row.id === 'smoke-expired-counter'),
        ),
      );
      expect(ratesAfter).toHaveLength(scenario.expired ? 2 : 3);
    });
  }
});
