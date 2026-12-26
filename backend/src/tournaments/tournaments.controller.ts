import { Body, Controller, Post, Get, UseGuards, Request, Query, ParseIntPipe, Param, Patch, Delete } from '@nestjs/common';
import { TournamentsService } from './tournaments.service.js';
import { CreateTournamentDTO } from './tournaments.dto.js';
import { AuthGuard } from '../auth/auth.guard.js';
import type { AuthRequest } from '../auth/auth.controller.js';
import { TournamentType } from '../generated/prisma/enums.js';

@Controller('tournaments')
export class TournamentsController {
  constructor(private readonly tournamentsService: TournamentsService) { }

  @UseGuards(AuthGuard)
  @Post('create')
  create(
    @Body() dto: CreateTournamentDTO,
    @Request() req: AuthRequest,
  ) {
    return this.tournamentsService.create(dto, req.user.userId);
  }

  @Get()
  findAll() {
    return this.tournamentsService.findAll();
  }

  @Get("search")
  findByNameAndType(@Query('title') searchString: string, @Query("type") type?: TournamentType) {
    return this.tournamentsService.findByNameAndType(searchString, type);
  }


  @UseGuards(AuthGuard)
  @Get('my')
  findMyTournaments(@Request() req: AuthRequest) {
    return this.tournamentsService.findByCreatorId(req.user.userId);
  }

  @UseGuards(AuthGuard)
  @Delete('delete/:id')
  async deleteTournament(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: AuthRequest,
  ) {
    return this.tournamentsService.deleteTournament(id, req.user);
  }

  @Get(":id")
  findById(@Param("id", ParseIntPipe) id: number) {
    return this.tournamentsService.findById(id);
  }

  @UseGuards(AuthGuard)
  @Patch(":id/end")
  endTournament(
    @Param("id", ParseIntPipe) id: number,
    @Request() req: AuthRequest,
  ) {
    return this.tournamentsService.endTournament(id, req.user);
  }

  @UseGuards(AuthGuard)
  @Post(':id/start')
  startTournament(
    @Param("id", ParseIntPipe) id: number,
    @Request() req: AuthRequest,
  ) {
    return this.tournamentsService.startTournament(id, req.user);
  }
}
