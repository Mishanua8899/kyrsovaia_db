import { BadRequestException, Injectable, MethodNotAllowedException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';
import type { TournamentMatch } from '../generated/prisma/client.js';
import { UpdateMatchDTO } from './matches.dto.js';
import { TournamentsService } from '../tournaments/tournaments.service.js';
import { JwtPayload } from '../auth/auth.controller.js';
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

async updateMatch(matchId: number, dto: UpdateMatchDTO, user: JwtPayload) {
        const match = await this.prisma.tournamentMatch.findUnique({
            where: { id: matchId },
        });

        if (!match) {
            throw new NotFoundException('Матч не найден');
        }

        const tournament = await this.prisma.tournament.findFirst({
            where: {
                rounds: {
                    some: {
                        matches: { some: { id: matchId } },
                    },
                },
            },
        });

        if (!tournament) {
            throw new NotFoundException('Турнир не найден');
        }

        const isOwner = tournament.creatorId === user?.userId;
        const isSuperAdmin = user?.role === 'SUPER_ADMIN';

        if (!isOwner && !isSuperAdmin) {
            throw new ForbiddenException(
                'Только создатель турнира или SUPER_ADMIN может изменять матч',
            );
        }

        if (tournament.status === 'FINISHED') {
            throw new BadRequestException('Нельзя изменять счет в завершенном турнире');
        }

        let winnerId: number | null = null;
        if (dto.team1Score > dto.team2Score) {
            winnerId = match.team1Id;
        } else if (dto.team1Score < dto.team2Score) {
            winnerId = match.team2Id;
        }

        if (tournament.sportType === 'BASKETBALL' && winnerId === null) {
            throw new BadRequestException('Невозможен ничейный матч в баскетболе');
        }

        if (tournament.type === 'SINGLE_ELIMINATION' && winnerId === null) {
            throw new BadRequestException('Невозможен ничейный матч в плейофф');
        }

        const isScoreChanged =
            match.team1Score !== dto.team1Score ||
            match.team2Score !== dto.team2Score;

        // Победитель изменился? (в плейофф это означает, что ветка ниже невалидна)
        const winnerChanged = match.winnerId !== winnerId;

        const updated = await this.prisma.$transaction(async (tx) => {
            if (isScoreChanged) {
                await tx.matchPlayerStat.deleteMany({ where: { matchId } });
            }

            const updatedMatch = await tx.tournamentMatch.update({
                where: { id: matchId },
                data: {
                    team1Score: dto.team1Score,
                    team2Score: dto.team2Score,
                    winnerId,
                },
                include: {
                    team1: true,
                    team2: true,
                    winner: true,
                },
            });

            if (winnerChanged && updatedMatch.nextMatchId !== null) {
                const nextMatchId = updatedMatch.nextMatchId;
                const slot = updatedMatch.nextMatchSlot;

                const nextUpdate: any = {
                    team1Score: null,
                    team2Score: null,
                    winnerId: null,
                };

                if (slot === 'P1') {
                    nextUpdate.team1Id = winnerId;
                } else if (slot === 'P2') {
                    nextUpdate.team2Id = winnerId;
                }

                await tx.matchPlayerStat.deleteMany({ where: { matchId: nextMatchId } });
                await tx.tournamentMatch.update({
                    where: { id: nextMatchId },
                    data: nextUpdate,
                });

                const clearDownstream = async (currentMatchId: number) => {
                    const m = await tx.tournamentMatch.findUnique({
                        where: { id: currentMatchId },
                    });

                    if (!m || m.nextMatchId === null) return;

                    const nextId = m.nextMatchId;
                    const nextSlot = m.nextMatchSlot;

                    const nextMatch = await tx.tournamentMatch.findUnique({
                        where: { id: nextId },
                    });

                    if (!nextMatch) return;

                    const clearData: any = {
                        team1Score: null,
                        team2Score: null,
                        winnerId: null,
                    };

                    if (nextSlot === 'P1') {
                        clearData.team1Id = null;
                    } else if (nextSlot === 'P2') {
                        clearData.team2Id = null;
                    }

                    await tx.matchPlayerStat.deleteMany({ where: { matchId: nextId } });
                    await tx.tournamentMatch.update({
                        where: { id: nextId },
                        data: clearData,
                    });

                    await clearDownstream(nextId);
                };

                await clearDownstream(nextMatchId);
            }

            return updatedMatch;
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
                team1: { include: { members: true } },
                team2: { include: { members: true } },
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

    async addMatchProtocol(matchId: number, firstText: string, secondText: string, user: JwtPayload) {
        if (!matchId) {
            throw new BadRequestException('matchId не найден');
        }

        const match = await this.prisma.tournamentMatch.findUnique({
            where: { id: matchId },
            include: {
                round: {
                    include: {
                        tournament: true,
                    },
                },
                team1: { include: { members: true } },
                team2: { include: { members: true } },
            },
        });

        if (!match) {
            throw new NotFoundException('Матч не найден');
        }

        const tournament = match.round?.tournament;
        const isOwner = tournament?.creatorId === user?.userId;
        const isSuperAdmin = user?.role === 'SUPER_ADMIN';

        if (!isOwner && !isSuperAdmin) {
            throw new ForbiddenException(
                'Только создатель турнира или SUPER_ADMIN может изменять протокол матча',
            );
        }

        if (!match.team1Score && !match.team2Score) {
            throw new NotFoundException('Матч не сыгран');
        }

        const parseProtocol = (text: string, teamMembers: { id: number; playerName: string }[]) => {
            const lines = text.split('\n');
            const stats = [];

            for (const line of lines) {
                const trimmedLine = line.trim();
                if (!trimmedLine) continue;

                const regex = /^(.+?)\s+(\d+)\s*$/;
                const matchResult = trimmedLine.match(regex);

                if (!matchResult) {
                    throw new BadRequestException(
                        `Неверный формат строки: "${trimmedLine}". Ожидалось: "Фамилия И.О. число"`,
                    );
                }

                const playerName = matchResult[1].trim();
                const goalsScored = parseInt(matchResult[2], 10);

                const player = teamMembers.find(
                    (m) => m.playerName.toLowerCase() === playerName.toLowerCase(),
                );

                if (!player) {
                    throw new NotFoundException(
                        `Игрок "${playerName}" не найден в составе команды этого матча. Проверьте правильность написания.`,
                    );
                }

                stats.push({
                    playerId: player.id,
                    goalsScored,
                });
            }


            return stats;
        };

        const team1Stats = parseProtocol(firstText || '', match.team1?.members || []);

        const writenCountGoals1 = team1Stats.reduce((accumulator, current, index) => {
            return accumulator + current.goalsScored;
        }, 0);

        const scoredGoals1 = match.team1Score;

        if (writenCountGoals1 !== scoredGoals1) {
            throw new BadRequestException("Кол-во записанных голов 1 команды не совпадает с фактическим");
        }

        const team2Stats = parseProtocol(secondText || '', match.team2?.members || []);

        const writenCountGoals2 = team2Stats.reduce((accumulator, current, index) => {
            return accumulator + current.goalsScored;
        }, 0);

        const scoredGoals2 = match.team2Score;

        if (writenCountGoals2 !== scoredGoals2) {
            throw new BadRequestException("Кол-во записанных голов 1 команды не совпадает с фактическим");
        }

        const allStatsData = [
            ...team1Stats.map((s) => ({ matchId, playerId: s.playerId, goalsScored: s.goalsScored })),
            ...team2Stats.map((s) => ({ matchId, playerId: s.playerId, goalsScored: s.goalsScored })),
        ];

        return await this.prisma.$transaction(async (tx) => {
            await tx.matchPlayerStat.deleteMany({
                where: { matchId },
            });

            if (allStatsData.length > 0) {
                await tx.matchPlayerStat.createMany({
                    data: allStatsData,
                });
            }

            return tx.tournamentMatch.findUnique({
                where: { id: matchId },
                include: {
                    team1: true,
                    team2: true,
                    playerStats: {
                        include: {
                            player: true,
                        },
                    },
                },
            });
        });
    }
}
