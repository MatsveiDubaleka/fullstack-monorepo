import 'reflect-metadata'
import './env'
import { NestFactory } from '@nestjs/core'
import { createExpressMiddleware } from '@trpc/server/adapters/express'
import { AppModule } from './app.module'
import { DatabaseService } from './db/client'
import { appRouter } from './trpc/router'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  const { db } = app.get(DatabaseService)
  app.enableShutdownHooks()
  app.use('/api/trpc', createExpressMiddleware({
    router: appRouter,
    createContext: () => ({ db }),
  }))
  await app.listen(Number(process.env.PORT ?? 3001), '127.0.0.1')
}

void bootstrap()
