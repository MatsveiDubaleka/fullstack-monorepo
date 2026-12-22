import { pgTable, timestamp, uuid, varchar } from 'drizzle-orm/pg-core'

export const notes = pgTable('notes', {
  id: uuid().defaultRandom().primaryKey(),
  title: varchar({ length: 120 }).notNull(),
  createdAt: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
})
