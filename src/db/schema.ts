import { relations, sql } from 'drizzle-orm';
import {
  check,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const capsules = pgTable(
  'capsules',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    title: varchar('title', { length: 120 }).notNull(),
    message: text('message').notNull(),
    category: varchar('category', { length: 40 }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    unlockAt: timestamp('unlock_at', { withTimezone: true }).notNull(),
    status: varchar('status', { length: 16 }).notNull().default('locked'),
  },
  (table) => [
    index('capsules_user_created_idx').on(table.userId, table.createdAt),
    check('capsules_title_nonempty', sql`length(trim(${table.title})) > 0`),
    check('capsules_message_nonempty', sql`length(trim(${table.message})) > 0`),
    check(
      'capsules_category_valid',
      sql`${table.category} IN ('Personal Growth', 'Career', 'Dreams', 'Relationships', 'Memories', 'Other')`,
    ),
    check('capsules_status_valid', sql`${table.status} IN ('locked', 'unlocked')`),
  ],
);

export const usersRelations = relations(users, ({ many }) => ({
  capsules: many(capsules),
}));

export const capsulesRelations = relations(capsules, ({ one }) => ({
  owner: one(users, {
    fields: [capsules.userId],
    references: [users.id],
  }),
}));

export type UserRow = typeof users.$inferSelect;
export type CapsuleRow = typeof capsules.$inferSelect;
