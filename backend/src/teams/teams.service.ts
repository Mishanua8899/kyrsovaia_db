import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';
import { CreateTeamDTO } from './teams.dto.js';
import type { JwtPayload } from '../auth/auth.controller.js';

@Injectable()
export class TeamsService {
    constructor(
        private readonly prisma: PrismaService,
    ) { }

    private assertCanEdit(tournament: { creatorId: number } | null | undefined, user: JwtPayload) {
        const isOwner = tournament?.creatorId === user?.userId;
        const isSuperAdmin = user?.role === 'SUPER_ADMIN';
        if (!isOwner && !isSuperAdmin) {
            throw new ForbiddenException(
                'Только создатель турнира или SUPER_ADMIN может управлять командами',
            );
        }
    }

    async GetTeam(id: number) {
        const team = await this.prisma.team.findUnique({
            where: { id },
            include: { members: true },
        });

        if (!team) {
            throw new NotFoundException(`Команда с id ${id} не найдена`);
        }

        return team;
    }

    async GetTeamsInTournament(tournamentId: number) {
        return this.prisma.team.findMany({
            where: { tournamentId },
        });
    }

    async CreateTeamInTournament(dto: CreateTeamDTO, user: JwtPayload) {
        const tournament = await this.prisma.tournament.findUnique({
            where: { id: dto.tournamentId },
            include: { teams: true },
        });

        if (!tournament) throw new NotFoundException("Турнир не найден");

        this.assertCanEdit(tournament, user);

        if (tournament.status !== 'REGISTRATION') {
            throw new BadRequestException("Регистрация команд закрыта");
        }

        const duplicateTeam = tournament.teams.find((team) => team.name === dto.name);
        if (duplicateTeam) {
            throw new BadRequestException("Такая команда уже есть");
        }

        const teamsCount = await this.prisma.team.count({ where: { tournamentId: dto.tournamentId } });
        if (teamsCount >= tournament.maxParticipants) {
            throw new BadRequestException("Достигнут максимальный лимит участников");
        }

        return this.prisma.team.create({
            data: {
                name: dto.name,
                tournamentId: dto.tournamentId,
            },
        });
    }

    async DeleteTeam(id: number, user: JwtPayload) {
        const team = await this.prisma.team.findUnique({
            where: { id },
            include: { tournament: true },
        });

        if (!team) {
            throw new NotFoundException("Команда не найдена");
        }

        this.assertCanEdit(team.tournament, user);

        if (team.tournament.status !== 'REGISTRATION') {
            throw new BadRequestException("Нельзя удалить команду после завершения регистрации");
        }

        return this.prisma.team.delete({ where: { id } });
    }
}