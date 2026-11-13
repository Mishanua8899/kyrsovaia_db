import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';
import { MatchesService } from '../matches/matches.service.js';

@Injectable()
export class TournamentStatsService {
    constructor(private prisma: PrismaService, private readonly matchesService: MatchesService) { }

    async GetTournamentStats(tournamentId: number) {
        const tournament = await this.prisma.tournament.findUnique({
            where: {
                id: tournamentId,
            }
        })
        const matches = await this.matchesService.getMatchesByTournamentId(tournamentId)

        const statsMap = new Map<number, {
            teamId: number;
            played: number;
            won: number;
            drawn: number;
            lost: number;
            goalsFor: number;
            goalsAgainst: number;
            points: number;
        }>();

        for (const match of matches) {
            const { team1Id, team2Id, team1Score, team2Score } = match;

            if (team1Id == null || team2Id == null || team1Score == null || team2Score == null) {
                continue;
            }

            if (!statsMap.has(team1Id)) statsMap.set(team1Id, { teamId: team1Id, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 });
            if (!statsMap.has(team2Id)) statsMap.set(team2Id, { teamId: team2Id, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 });

            const stat1 = statsMap.get(team1Id)!;
            const stat2 = statsMap.get(team2Id)!;

            stat1.played++;
            stat2.played++;
            stat1.goalsFor += team1Score;
            stat1.goalsAgainst += team2Score;
            stat2.goalsFor += team2Score;
            stat2.goalsAgainst += team1Score;

            if (team1Score > team2Score) {
                stat1.won++;
                if (tournament?.sportType === "BASKETBALL") 
                {
                    stat1.points += 2;
                    stat2.points += 1;
                }
                else if(tournament?.sportType === "FOOTBALL") stat1.points += 3;

                stat2.lost++;
            } else if (team1Score < team2Score) {
                stat2.won++;
                if (tournament?.sportType === "BASKETBALL") 
                {
                    stat2.points += 2;
                    stat1.points += 1;
                }
                else if(tournament?.sportType === "FOOTBALL") stat2.points += 3;
                stat1.lost++;
            } else {
                stat1.drawn++; stat1.points += 1;
                stat2.drawn++; stat2.points += 1;
            }
        }

        const standings = Array.from(statsMap.values()).map(stat => ({
            ...stat,
            goalDifference: stat.goalsFor - stat.goalsAgainst,
        })).sort((a, b) => {
            if (b.points !== a.points) return b.points - a.points;
            if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
            return b.goalsFor - a.goalsFor;
        });

        return standings;

    }


}
