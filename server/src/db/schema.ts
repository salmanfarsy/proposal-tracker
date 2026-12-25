import {
  pgTable,
  serial,
  text,
  integer,
  numeric,
  boolean,
  timestamp,
  pgEnum,
} from 'drizzle-orm/pg-core';

export const planEnum = pgEnum('plan', ['free', 'pro']);
export const proposalStatusEnum = pgEnum('proposal_status', [
  'Applied',
  'Interviewing',
  'Won',
  'Lost',
]);

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  plan: planEnum('plan').default('free').notNull(),
  stripeCustomerId: text('stripe_customer_id'),
  isDemo: boolean('is_demo').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const proposals = pgTable('proposals', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  jobUrl: text('job_url'),
  platform: text('platform').default('Upwork').notNull(),
  connectsSpent: integer('connects_spent').default(0).notNull(),
  bidAmount: numeric('bid_amount', { precision: 10, scale: 2 }).default('0').notNull(),
  status: proposalStatusEnum('status').default('Applied').notNull(),
  notes: text('notes'),
  appliedAt: timestamp('applied_at').defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Proposal = typeof proposals.$inferSelect;
export type NewProposal = typeof proposals.$inferInsert;
