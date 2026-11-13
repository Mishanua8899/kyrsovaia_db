import { Module } from '@nestjs/common';
import { RosterService } from './roster.service.js';
import { RosterController } from './roster.controller.js';
import { PrismaService } from '../prisma.service.js';

@Module({
  controllers: [RosterController],
  providers: [RosterService, PrismaService],
})
export class RosterModule {}
