import { Injectable, type OnModuleDestroy } from '@nestjs/common'
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly client
  readonly db

  constructor() {
    const url = process.env.DATABASE_URL
    if (!url) throw new Error('DATABASE_URL is required')
    this.client = postgres(url, { max: 5, connect_timeout: 5 })
    this.db = drizzle(this.client)
  }

  async onModuleDestroy() {
    await this.client.end({ timeout: 5 })
  }
}
