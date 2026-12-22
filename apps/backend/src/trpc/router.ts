import { initTRPC } from '@trpc/server'
import { desc } from 'drizzle-orm'
import { z } from 'zod'
import type { DatabaseService } from '../db/client'
import { notes } from '../db/schema'

const t = initTRPC.context<Pick<DatabaseService, 'db'>>().create()

export const appRouter = t.router({
  notes: t.router({
    list: t.procedure.query(({ ctx }) =>
      ctx.db.select().from(notes).orderBy(desc(notes.createdAt), desc(notes.id)).limit(50),
    ),
    create: t.procedure
      .input(z.object({ title: z.string().trim().min(1).max(120) }))
      .mutation(async ({ ctx, input }) => {
        const [note] = await ctx.db.insert(notes).values(input).returning()
        return note
      }),
  }),
})

export type AppRouter = typeof appRouter
