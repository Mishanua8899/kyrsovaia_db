import { Controller, Param, ParseIntPipe } from '@nestjs/common';
import { TournamentStatsService } from './tournament-stats.service.js';
import { Get } from '@nestjs/common';

@Controller('tournament-stats')
export class TournamentStatsController {
  constructor(private readonly tournamentStatsService: TournamentStatsService) {}

  @Get(":id")
  GetStats(@Param("id", ParseIntPipe) id: number){
    return this.tournamentStatsService.GetTournamentStats(id)
  }
  
}
