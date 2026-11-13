import { Controller, Get, Param, ParseIntPipe, Body, Patch } from '@nestjs/common';
import { MatchesService } from './matches.service.js';
import { UpdateMatchDTO } from './matches.dto.js';

@Controller('matches')
export class MatchesController {
  constructor(private readonly matchesService: MatchesService) { }

  @Get("getAll")
  getAllMatches() {
    return this.matchesService.getAllMatches()
  }

  @Get("getByTournament/:id")
  getMatchesByTournament(@Param("tournamentId", ParseIntPipe) tournamentId: number) {
    return this.matchesService.getMatchesByTournamentId(tournamentId);
  }

  @Get("getById/:id")
  getMatchById(@Param("id", ParseIntPipe) id: number) {
    return this.matchesService.getMatchById(id);
  }

  @Get("get/:userId")
  getMatches(@Param("userId", ParseIntPipe) userId: number) {
    return this.matchesService.getMatches(userId)
  }

  @Patch(':id')
  async updateMatch(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMatchDTO) {
    return this.matchesService.updateMatch(id, dto);
  }

}
