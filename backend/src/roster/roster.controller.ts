import { Controller, Param, ParseIntPipe, Post, Body, Delete, UseGuards, Request } from '@nestjs/common';
import { RosterService } from './roster.service.js';
import { AuthGuard } from '../auth/auth.guard.js';
import type { AuthRequest } from '../auth/auth.controller.js';

@UseGuards(AuthGuard)
@Controller('roster')
export class RosterController {
  constructor(private readonly rosterService: RosterService) { }

  @Post('fill')
  async fillRoaster(
    @Body() body: { teamId: number; text: string },
    @Request() req: AuthRequest,
  ) {
    return this.rosterService.AddRoaster(body.teamId, body.text, req.user);
  }

  @Post('add')
  async addPlayer(
    @Body() body: { teamId: number; playerName: string },
    @Request() req: AuthRequest,
  ) {
    return this.rosterService.addPlayer(body.teamId, body.playerName, req.user);
  }

  @Delete('delete/:id')
  async deleteMember(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: AuthRequest,
  ) {
    return this.rosterService.deleteMember(id, req.user);
  }
}