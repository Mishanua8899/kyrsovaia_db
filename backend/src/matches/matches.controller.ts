import { Controller, Get, Param, ParseIntPipe, Body, Patch, UseGuards, Request } from '@nestjs/common';
import { MatchesService } from './matches.service.js';
import { UpdateMatchDTO } from './matches.dto.js';
import { AuthGuard } from '../auth/auth.guard.js';
import type { AuthRequest } from '../auth/auth.controller.js';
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

  @UseGuards(AuthGuard)
  @Patch(':id/protocol')
  async addMatchProtocol(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: { firstText: string; secondText: string },
    @Request() req: AuthRequest,
  ) {
    return this.matchesService.addMatchProtocol(
      id,
      dto.firstText,
      dto.secondText,
      req.user,
    );
  }

  @UseGuards(AuthGuard)
  @Patch(':id')
  async updateMatch(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMatchDTO,
    @Request() req: AuthRequest,
  ) {
    return this.matchesService.updateMatch(id, dto, req.user);
  }
}





