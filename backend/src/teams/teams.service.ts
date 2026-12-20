import { Injectable, NotAcceptableException } from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';
import { CreateTeamDTO } from './teams.dto.js';
import { NotFoundException, BadRequestException } from '@nestjs/common';

@Injectable()
export class TeamsService {
    constructor(
        private readonly prisma: PrismaService,
    ) { }

    async GetTeam(id: number)
    {
        const team = await this.prisma.team.findUnique({
            where:{
                id: id
            },
            include: {
                members: true, 
            },
        })

        if (!team) {
            throw new NotFoundException(`Команда с id ${id} не найдена`);
        }

        return team;
    }

    async GetTeamsInTournament(tournamentId: number) {
        return this.prisma.team.findMany({
            where: {
                tournamentId: tournamentId
            }
        })
    }

    

    async CreateTeamInTournament(dto: CreateTeamDTO) {
        const tournament = await this.prisma.tournament.findUnique({
            where: { id: dto.tournamentId },
            include:{
                teams: true
            }
        });

        if (!tournament) throw new NotFoundException("Турнир не найден");
        if (tournament.status !== 'REGISTRATION') {
            throw new BadRequestException("Регистрация команд закрыта");
        }

        const dublicateTeam = tournament.teams.find((team) => team.name === dto.name);
        if(dublicateTeam)
        {
            throw new BadRequestException("Такая команды уже есть")
        }


        const teamsCount = await this.prisma.team.count({ where: { tournamentId: dto.tournamentId } });
        if (teamsCount >= tournament.maxParticipants) {
            throw new BadRequestException("Достигнут максимальный лимит участников");
        }

        return this.prisma.team.create({
            data: {
                name: dto.name,
                tournamentId: dto.tournamentId,
            }
        });
    }

    async DeleteTeam(id: number)
    {
        const team = await this.prisma.team.findUnique({
            where: { id },
            include: { tournament: true }
        });

        if (!team) {
            throw new NotFoundException("Команда не найдена");
        }

        if (team.tournament.status !== 'REGISTRATION') {
            throw new BadRequestException("Нельзя удалить команду после завершения регистрации");
        }

        return this.prisma.team.delete({
            where: { id }
        });
    }
}
