import { Module } from '@nestjs/common';
import { TournamentsModule } from './tournaments/tournaments.module.js';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';
import { MatchesModule } from './matches/matches.module.js';
import { TeamsModule } from './teams/teams.module.js';
import { TournamentStatsModule } from './tournament-stats/tournament-stats.module.js';
import { RosterModule } from './roster/roster.module.js';


@Module({
  imports: [TournamentsModule, UsersModule, AuthModule, MatchesModule, TeamsModule, TournamentStatsModule, RosterModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
