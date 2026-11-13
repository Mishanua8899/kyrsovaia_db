import { Controller, Param, ParseIntPipe, Post, Body, Delete } from '@nestjs/common';
import { RosterService } from './roster.service.js';
import { text } from 'stream/consumers';

@Controller('roster')
export class RosterController {
  constructor(private readonly rosterService: RosterService) { }

  @Post('fill')
  async fillRoaster(@Body() body: { teamId: number; text: string }) {
    return this.rosterService.AddRoaster(body.teamId, body.text);
  }

  @Post('add')
  async addPlayer(@Body() body: { teamId: number; playerName: string }) {
    return this.rosterService.addPlayer(body.teamId, body.playerName);
  }

  @Delete('delete/:id')
  async deleteMember(@Param('id', ParseIntPipe) id: number) {
    return this.rosterService.deleteMember(id);
  }

}
