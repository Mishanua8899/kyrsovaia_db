import { Module } from '@nestjs/common';
import { TournamentsService } from './tournaments.service.js';
import { TournamentsController } from './tournaments.controller.js';
import { PrismaService } from '../prisma.service.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { MatchesService } from '../matches/matches.service.js';

@Module({
  
  controllers: [TournamentsController],
  providers: [TournamentsService, PrismaService, AuthGuard, MatchesService],
})
export class TournamentsModule {}
