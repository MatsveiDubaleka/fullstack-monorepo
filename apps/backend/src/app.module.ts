import { Module } from '@nestjs/common'
import { DatabaseService } from './db/client'

@Module({ providers: [DatabaseService] })
export class AppModule {}
