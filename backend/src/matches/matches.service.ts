import { BadRequestException, Injectable, MethodNotAllowedException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';
import type { TournamentMatch } from '../generated/prisma/client.js';
import { UpdateMatchDTO } from './matches.dto.js';
import { TournamentsService } from '../tournaments/tournaments.service.js';

@Injectable()
export class MatchesService {
    constructor(
        private readonly prisma: PrismaService,

    ) { }

    async getMatches(userId: number) {
        return this.prisma.tournamentMatch.findMany({
            where: {
                round: {
                    tournament: {
                        creatorId: userId,
                    },
                },
                team1Score: {
                    not: null
                },

                team2Score: {
                    not: null
                }

            },
            include: {
                round: true,
                team1: true,
                team2: true,
                winner: true,
            },
            orderBy: [
                { roundId: 'asc' },
                { matchNumberInRound: 'asc' },
            ],
        });
    }

    async getAllMatches() {
        return this.prisma.tournamentMatch.findMany({
            where: {
                team1Score: {
                    not: null
                },
                team2Score: {
                    not: null
                }
            },
            include: {
                round: true,
                team1: true,
                team2: true,
                winner: true,
            },
            orderBy: [
                { roundId: 'asc' },
                { matchNumberInRound: 'asc' },
            ],
        });
    }

    async getMatchesByTournamentId(tournamentId: number) {
        return this.prisma.tournamentMatch.findMany({
            where: {
                round: {
                    tournamentId: tournamentId
                },
                team1Score: { not: null },
                team2Score: { not: null },
            },

            include: {
                round: true,
                team1: true,
                team2: true,
                winner: true,
            },
        })
    }

    async updateMatch(matchId: number, dto: UpdateMatchDTO) {
        const match = await this.prisma.tournamentMatch.findUnique({
            where: { id: matchId },
        });

        const tournament = await this.prisma.tournament.findFirst({
            where: {
                rounds: {
                    some: {
                        matches: {
                            some: {
                                id: matchId
                            }
                        }
                    }
                }
            }
        })

        if (!match) {
            throw new NotFoundException('Матч не найден');
        }

        let winnerId: number | null = null;
        if (dto.team1Score > dto.team2Score) {
            winnerId = match.team1Id;
        } else if (dto.team1Score < dto.team2Score) {
            winnerId = match.team2Id;
        }

        if (tournament?.sportType === "BASKETBALL" && winnerId === null) {
            throw new BadRequestException("Невозможен ничейный матч в баскетболе");
        }

        if (tournament?.type === "SINGLE_ELIMINATION" && winnerId === null) {
            throw new BadRequestException("Невозможен ничейный матч в плейофф");
        }

        const updated = await this.prisma.tournamentMatch.update({
            where: { id: matchId },
            data: {
                team1Score: dto.team1Score,
                team2Score: dto.team2Score,
                winnerId: winnerId,
            },
            include: {
                team1: true,
                team2: true,
                winner: true,
            }
        });

        if (updated.nextMatchId === null) {
            return updated;
        }



        const slot = updated.nextMatchSlot;
        const nextMatchId = updated.nextMatchId;

        const nextMatchData: any = {};

        if (slot === 'P1') {
            nextMatchData.team1Id = winnerId;
        } else if (slot === 'P2') {
            nextMatchData.team2Id = winnerId;
        }

        nextMatchData.team1Score = null;
        nextMatchData.team2Score = null;
        nextMatchData.winnerId = null;

        await this.prisma.tournamentMatch.update({
            where: { id: nextMatchId },
            data: nextMatchData,
        });

        return updated;
    }

    async getMatchById(matchId: number) {
        const match = await this.prisma.tournamentMatch.findUnique({
            where: { id: matchId },
            include: {
                round: {
                    include: {
                        tournament: true,
                    },
                },
                team1: true,
                team2: true,
                winner: true,
                playerStats: {
                    include: {
                        player: true,
                    },
                },
            },
        });

        if (!match) {
            throw new NotFoundException('Матч не найден');
        }

        return match;
    }


}
