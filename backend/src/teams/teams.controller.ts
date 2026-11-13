import { Body, Controller, ParseIntPipe, Query } from '@nestjs/common';
import { TeamsService } from './teams.service.js';
import { Get, Post, Delete, Param } from '@nestjs/common';
import { CreateTeamDTO, DeleteTeamDTO } from './teams.dto.js';

@Controller('teams')
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) { }

  @Get("getAll")
  getTeamsAll(@Query("tournamentId", ParseIntPipe) tournamentId: number) {
    return this.teamsService.GetTeamsInTournament(tournamentId)
  }

  @Post("create")
  createTeam(@Body() dto: CreateTeamDTO) {
    return this.teamsService.CreateTeamInTournament(dto)
  }

  @Delete(":id")
  deleteTeam(@Param("id", ParseIntPipe) id: number) {
    return this.teamsService.DeleteTeam(id);
  }

  @Get("get/:id")
  getTeam(@Param("id", ParseIntPipe) id: number)
  {
    return this.teamsService.GetTeam(id);
  }




}
