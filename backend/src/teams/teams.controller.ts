import { Body, Controller, ParseIntPipe, Query, Get, Post, Delete, Param, UseGuards, Request } from '@nestjs/common';
import { TeamsService } from './teams.service.js';
import { CreateTeamDTO } from './teams.dto.js';
import { AuthGuard } from '../auth/auth.guard.js';
import type { AuthRequest } from '../auth/auth.controller.js';

@Controller('teams')
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) { }

  @Get("getAll")
  getTeamsAll(@Query("tournamentId", ParseIntPipe) tournamentId: number) {
    return this.teamsService.GetTeamsInTournament(tournamentId);
  }

  @UseGuards(AuthGuard)
  @Post("create")
  createTeam(
    @Body() dto: CreateTeamDTO,
    @Request() req: AuthRequest,
  ) {
    return this.teamsService.CreateTeamInTournament(dto, req.user);
  }

  @UseGuards(AuthGuard)
  @Delete(":id")
  deleteTeam(
    @Param("id", ParseIntPipe) id: number,
    @Request() req: AuthRequest,
  ) {
    return this.teamsService.DeleteTeam(id, req.user);
  }

  @Get("get/:id")
  getTeam(@Param("id", ParseIntPipe) id: number) {
    return this.teamsService.GetTeam(id);
  }
}