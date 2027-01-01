import { and, desc, eq, lte, sql } from 'drizzle-orm';
import { db } from './index.ts';
import { capsules, users, type CapsuleRow } from './schema.ts';
import type { CapsuleCategory, CapsuleFilter, CapsuleStatus } from '../types/capsule.ts';
import type { ValidatedCapsuleInput } from '../server/validation.ts';

export interface CapsuleApiDto {
  id: string;
  title: string;
  message: string | null;
  category: CapsuleCategory;
  createdAt: string;
  unlockAt: string;
  status: CapsuleStatus;
}

export interface CapsuleListResult {
  capsules: CapsuleApiDto[];
  counts: {
    total: number;
    locked: number;
    unlocked: number;
  };
  serverTime: string;
}

export interface CapsuleSingleResult {
  capsule: CapsuleApiDto;
  serverTime: string;
}

interface ProjectedCapsuleRow {
  id: string;
  title: string;
  message: string | null;
  category: string;
  createdAt: Date;
  unlockAt: Date;
  isUnlocked: boolean;
  dbNow: Date;
}

/**
 * Pure DTO mapper used for unit verification and DB-projected responses.
 * Locked capsules NEVER expose message plaintext.
 */
export function toCapsuleDto(row: CapsuleRow, authoritativeNowMs: number): CapsuleApiDto {
  const isUnlocked = row.unlockAt.getTime() <= authoritativeNowMs;
  return {
    id: row.id,
    title: row.title,
    message: isUnlocked ? row.message : null,
    category: row.category as CapsuleCategory,
    createdAt: row.createdAt.toISOString(),
    unlockAt: row.unlockAt.toISOString(),
    status: isUnlocked ? 'unlocked' : 'locked',
  };
}

function mapProjectedRow(row: ProjectedCapsuleRow): CapsuleApiDto {
  return {
    id: row.id,
    title: row.title,
    message: row.isUnlocked ? row.message : null,
    category: row.category as CapsuleCategory,
    createdAt: new Date(row.createdAt).toISOString(),
    unlockAt: new Date(row.unlockAt).toISOString(),
    status: row.isUnlocked ? 'unlocked' : 'locked',
  };
}

/**
 * Reads the authoritative PostgreSQL database clock (UTC).
 */
export async function getDatabaseNow(): Promise<Date> {
  try {
    const result = await db.execute<{ db_now: string }>(sql`SELECT NOW() AS db_now`);
    const raw = result.rows[0]?.db_now;
    if (!raw) {
      throw new Error('Database clock unavailable.');
    }
    return new Date(raw);
  } catch (error) {
    console.error('Database clock query failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function getOrCreateUser(uid: string, email: string) {
  try {
    const result = await db
      .insert(users)
      .values({ uid, email })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function createCapsuleForUser(
  userId: number,
  input: ValidatedCapsuleInput,
): Promise<CapsuleSingleResult> {
  try {
    const [created] = await db
      .insert(capsules)
      .values({
        userId,
        title: input.title,
        message: input.message,
        category: input.category,
        unlockAt: input.unlockAt,
        status: 'locked',
      })
      .returning({
        id: capsules.id,
        title: capsules.title,
        category: capsules.category,
        createdAt: capsules.createdAt,
        unlockAt: capsules.unlockAt,
        dbNow: sql<Date>`NOW()`,
      });

    return {
      capsule: {
        id: created.id,
        title: created.title,
        message: null,
        category: created.category as CapsuleCategory,
        createdAt: new Date(created.createdAt).toISOString(),
        unlockAt: new Date(created.unlockAt).toISOString(),
        status: 'locked',
      },
      serverTime: new Date(created.dbNow).toISOString(),
    };
  } catch (error) {
    console.error('Failed to insert capsule:', error);
    throw new Error('Unable to save your capsule right now. Please try again later.', {
      cause: error,
    });
  }
}

/**
 * Lists capsules belonging strictly to userId using PostgreSQL NOW() as the
 * single source of truth. Plaintext for locked rows is masked inside SQL itself.
 */
export async function listCapsulesForUser(
  userId: number,
  statusFilter: CapsuleFilter = 'all',
): Promise<CapsuleListResult> {
  try {
    // Keep persisted status column aligned with authoritative DB clock
    await db
      .update(capsules)
      .set({ status: 'unlocked' })
      .where(
        and(
          eq(capsules.userId, userId),
          eq(capsules.status, 'locked'),
          lte(capsules.unlockAt, sql`NOW()`),
        ),
      );

    const rows = await db
      .select({
        id: capsules.id,
        title: capsules.title,
        message: sql<string | null>`CASE WHEN ${capsules.unlockAt} <= NOW() THEN ${capsules.message} ELSE NULL END`,
        category: capsules.category,
        createdAt: capsules.createdAt,
        unlockAt: capsules.unlockAt,
        isUnlocked: sql<boolean>`${capsules.unlockAt} <= NOW()`,
        dbNow: sql<Date>`NOW()`,
      })
      .from(capsules)
      .where(eq(capsules.userId, userId))
      .orderBy(desc(capsules.createdAt));

    const serverTime =
      rows.length > 0 ? new Date(rows[0].dbNow).toISOString() : (await getDatabaseNow()).toISOString();

    const allDtos = rows.map(mapProjectedRow);
    const lockedCount = allDtos.filter((item) => item.status === 'locked').length;
    const unlockedCount = allDtos.filter((item) => item.status === 'unlocked').length;

    const filtered =
      statusFilter === 'all' ? allDtos : allDtos.filter((item) => item.status === statusFilter);

    return {
      capsules: filtered,
      counts: {
        total: allDtos.length,
        locked: lockedCount,
        unlocked: unlockedCount,
      },
      serverTime,
    };
  } catch (error) {
    console.error('Failed to list capsules:', error);
    throw new Error('Unable to load your capsules right now. Please try again later.', {
      cause: error,
    });
  }
}

/**
 * Fetches a single capsule owned by userId using PostgreSQL NOW() as the
 * single source of truth. Plaintext for locked rows is masked inside SQL itself.
 */
export async function getCapsuleByIdForUser(
  userId: number,
  capsuleId: string,
): Promise<CapsuleSingleResult | null> {
  try {
    await db
      .update(capsules)
      .set({ status: 'unlocked' })
      .where(
        and(
          eq(capsules.id, capsuleId),
          eq(capsules.userId, userId),
          eq(capsules.status, 'locked'),
          lte(capsules.unlockAt, sql`NOW()`),
        ),
      );

    const [row] = await db
      .select({
        id: capsules.id,
        title: capsules.title,
        message: sql<string | null>`CASE WHEN ${capsules.unlockAt} <= NOW() THEN ${capsules.message} ELSE NULL END`,
        category: capsules.category,
        createdAt: capsules.createdAt,
        unlockAt: capsules.unlockAt,
        isUnlocked: sql<boolean>`${capsules.unlockAt} <= NOW()`,
        dbNow: sql<Date>`NOW()`,
      })
      .from(capsules)
      .where(and(eq(capsules.id, capsuleId), eq(capsules.userId, userId)));

    if (!row) {
      return null;
    }

    return {
      capsule: mapProjectedRow(row),
      serverTime: new Date(row.dbNow).toISOString(),
    };
  } catch (error) {
    console.error('Failed to fetch capsule by id:', error);
    throw new Error('Unable to retrieve capsule details right now. Please try again later.', {
      cause: error,
    });
  }
}

export async function deleteCapsuleByIdForUser(
  userId: number,
  capsuleId: string,
): Promise<boolean> {
  try {
    const deleted = await db
      .delete(capsules)
      .where(and(eq(capsules.id, capsuleId), eq(capsules.userId, userId)))
      .returning({ id: capsules.id });
    return deleted.length > 0;
  } catch (error) {
    console.error('Failed to delete capsule:', error);
    throw new Error('Unable to delete this capsule right now. Please try again later.', {
      cause: error,
    });
  }
}
