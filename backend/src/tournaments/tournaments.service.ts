import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';
import { CreateTournamentDTO } from './tournaments.dto.js';
import { contains } from 'class-validator';
import { TournamentType } from '../generated/prisma/enums.js';
import { MatchesService } from '../matches/matches.service.js';
import { JwtPayload } from '../auth/auth.controller.js';

@Injectable()
export class TournamentsService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly matchesService: MatchesService
    ) { }

    async create(dto: CreateTournamentDTO, userId: number) {
        return this.prisma.tournament.create({
            data: {
                title: dto.title,
                type: dto.type,
                sportType: dto.sportType,
                maxParticipants: dto.maxParticipants,
                creatorId: userId,
            },
        });
    }

    async deleteTournament(tournamentId: number, user: JwtPayload) {
        const tournament = await this.prisma.tournament.findUnique({
            where: { id: tournamentId },
            select: { id: true, creatorId: true },
        });

        if (!tournament) {
            throw new NotFoundException('Турнир не найден');
        }

        const isOwner = tournament.creatorId === user?.userId;
        const isSuperAdmin = user?.role === 'SUPER_ADMIN';

        if (!isOwner && !isSuperAdmin) {
            throw new ForbiddenException(
                'Только создатель турнира или SUPER_ADMIN может удалить турнир',
            );
        }

        await this.prisma.tournament.delete({
            where: { id: tournamentId },
        });

        return { deleted: true, id: tournamentId };
    }

    async findAll() {
        return this.prisma.tournament.findMany({
            orderBy: {
                createdAt: 'desc',
            },
            include: {
                _count: {
                    select: {
                        teams: true,
                    },
                },
            },
        });
    }

    async findByNameAndType(title: string, type?: TournamentType) {
        return this.prisma.tournament.findMany({
            where: {
                title: {
                    contains: title,
                },

                type: type ? { equals: type } : undefined,
            },
        });
    }

    async findById(id: number) {
        return this.prisma.tournament.findUnique({
            where: { id },
            include: {
                teams: true,
                rounds: {
                    include: {
                        matches: {
                            include: {
                                team1: true,
                                team2: true,
                                winner: true,
                            },
                            orderBy: { matchNumberInRound: 'asc' },
                        },
                    },
                    orderBy: { roundNumber: 'asc' },
                },
                _count: {
                    select: {
                        teams: true
                    },
                },
            },
        });
    }

    async findByCreatorId(creatorId: number) {
        return this.prisma.tournament.findMany({
            where: {
                creatorId: creatorId,
            },
            orderBy: {
                createdAt: 'desc',
            },
            include: {
                _count: {
                    select: {
                        teams: true,
                    },
                },
            },
        });
    }

    async startTournament(tournamentId: number, user: JwtPayload) {
        return this.prisma.$transaction(
            async (tx) => {
                const tournament = await tx.tournament.findUnique({
                    where: { id: tournamentId },
                    include: { teams: true },
                });

                if (!tournament) {
                    throw new NotFoundException('Турнир не найден');
                }

                const isOwner = tournament.creatorId === user?.userId;
                const isSuperAdmin = user?.role === 'SUPER_ADMIN';
                if (!isOwner && !isSuperAdmin) {
                    throw new ForbiddenException(
                        'Только создатель турнира или SUPER_ADMIN может запустить турнир',
                    );
                }

                if (tournament.status !== 'REGISTRATION') {
                    throw new BadRequestException('Турнир уже начат или завершен');
                }

                if (tournament.teams.length !== tournament.maxParticipants) {
                    throw new BadRequestException(
                        `Для начала турнира необходимо ${tournament.maxParticipants} команд`,
                    );
                }

                const claim = await tx.tournament.updateMany({
                    where: { id: tournamentId, status: 'REGISTRATION' },
                    data: { status: 'IN_PROGRESS' },
                });
                if (claim.count === 0) {
                    throw new BadRequestException('Турнир уже начат');
                }

                const updatedTournament = await tx.tournament.findUnique({
                    where: { id: tournamentId },
                });

                if (tournament.type === TournamentType.CHAMPIONSHIP) {
                    const round = await tx.tournamentRound.create({
                        data: {
                            tournamentId: tournament.id,
                            roundNumber: 1,
                            name: 'Тур 1',
                        },
                    });

                    const teams = tournament.teams;
                    let matchNumberInRound = 1;

                    for (let i = 0; i < teams.length; i++) {
                        for (let j = i + 1; j < teams.length; j++) {
                            await tx.tournamentMatch.create({
                                data: {
                                    roundId: round.id,
                                    matchNumberInRound: matchNumberInRound++,
                                    team1Id: teams[i].id,
                                    team2Id: teams[j].id,
                                },
                            });
                        }
                    }

                    return updatedTournament;
                }

                if (tournament.type === TournamentType.SINGLE_ELIMINATION) {
                    const teamCount = tournament.teams.length;

                    if (Math.log2(teamCount) % 1 !== 0) {
                        throw new BadRequestException(
                            'Для олимпийской системы количество команд должно быть степенью двойки',
                        );
                    }

                    const countOfRounds = Math.log2(teamCount);

                    const teams = [...tournament.teams];
                    for (let i = teams.length - 1; i > 0; i--) {
                        const j = Math.floor(Math.random() * (i + 1));
                        [teams[i], teams[j]] = [teams[j], teams[i]];
                    }

                    const createdRounds = [];
                    for (let i = 1; i <= countOfRounds; i++) {
                        createdRounds.push(
                            await tx.tournamentRound.create({
                                data: {
                                    tournamentId: tournament.id,
                                    roundNumber: i,
                                    name: i === countOfRounds ? 'Финал' : `Раунд ${i}`,
                                },
                            }),
                        );
                    }

                    let previousRoundMatches = [];
                    for (let i = 0; i < teams.length; i += 2) {
                        previousRoundMatches.push(
                            await tx.tournamentMatch.create({
                                data: {
                                    roundId: createdRounds[0].id,
                                    matchNumberInRound: i / 2 + 1,
                                    team1Id: teams[i].id,
                                    team2Id: teams[i + 1].id,
                                },
                            }),
                        );
                    }

                    for (let r = 1; r < countOfRounds; r++) {
                        const matchesInThisRound = previousRoundMatches.length / 2;
                        const currentRoundMatches = [];

                        for (let i = 0; i < matchesInThisRound; i++) {
                            currentRoundMatches.push(
                                await tx.tournamentMatch.create({
                                    data: {
                                        roundId: createdRounds[r].id,
                                        matchNumberInRound: i + 1,
                                    },
                                }),
                            );
                        }

                        for (let i = 0; i < currentRoundMatches.length; i++) {
                            const currentMatch = currentRoundMatches[i];
                            const prevMatch1 = previousRoundMatches[i * 2];
                            const prevMatch2 = previousRoundMatches[i * 2 + 1];

                            await tx.tournamentMatch.update({
                                where: { id: prevMatch1.id },
                                data: {
                                    nextMatchId: currentMatch.id,
                                    nextMatchSlot: 'P1',
                                },
                            });
                            await tx.tournamentMatch.update({
                                where: { id: prevMatch2.id },
                                data: {
                                    nextMatchId: currentMatch.id,
                                    nextMatchSlot: 'P2',
                                },
                            });
                        }

                        previousRoundMatches = currentRoundMatches;
                    }

                    return updatedTournament;
                }

                return updatedTournament;
            },
            { timeout: 20000 }, 
        );
    }

    async endTournament(tournamentId: number, user: JwtPayload) {
        const currentTournament = await this.findById(tournamentId);
        if (!currentTournament) return;

        const isOwner = currentTournament.creatorId === user?.userId;
        const isSuperAdmin = user?.role === 'SUPER_ADMIN';
        if (!isOwner && !isSuperAdmin) {
            throw new ForbiddenException(
                'Только создатель турнира или SUPER_ADMIN может завершить турнир',
            );
        }

        const matchesTournament = await this.matchesService.getMatchesByTournamentId(tournamentId);
        if (!matchesTournament || matchesTournament.length === 0) return;

        const teamsCount = currentTournament.maxParticipants;
        let targetMatchesCount = 0;

        if (currentTournament.type === "CHAMPIONSHIP") {
            targetMatchesCount = (teamsCount * (teamsCount - 1)) / 2;
        } else if (currentTournament.type === "SINGLE_ELIMINATION") {
            targetMatchesCount = teamsCount - 1;
        }


        if (matchesTournament.length === targetMatchesCount && targetMatchesCount > 0) {
            return this.prisma.tournament.update({
                where: { id: tournamentId },
                data: { status: "FINISHED" },
            });
        }
        else {
            return this.prisma.tournament.update({
                where: { id: tournamentId },
                data: { status: "IN_PROGRESS" },
            });
        }
    }

}
