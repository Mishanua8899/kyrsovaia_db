import { Module } from '@nestjs/common';
import { TournamentStatsService } from './tournament-stats.service.js';
import { TournamentStatsController } from './tournament-stats.controller.js';
import { PrismaService } from '../prisma.service.js';
import { MatchesService } from '../matches/matches.service.js';

@Module({
  controllers: [TournamentStatsController],
  providers: [TournamentStatsService, PrismaService, MatchesService],
})
export class TournamentStatsModule {}
