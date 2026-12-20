import { Module } from '@nestjs/common';
import { MatchesService } from './matches.service.js';
import { MatchesController } from './matches.controller.js';
import { PrismaService } from '../prisma.service.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { AuthController } from '../auth/auth.controller.js';

@Module({
  controllers: [MatchesController],
  providers: [MatchesService, PrismaService, AuthGuard],
})
export class MatchesModule {}
