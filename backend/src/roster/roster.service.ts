import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';
import type { JwtPayload } from '../auth/auth.controller.js';

@Injectable()
export class RosterService {
    constructor(private readonly prisma: PrismaService) { }

    private assertCanEdit(tournament: { creatorId: number } | null | undefined, user: JwtPayload) {
        const isOwner = tournament?.creatorId === user?.userId;
        const isSuperAdmin = user?.role === 'SUPER_ADMIN';
        if (!isOwner && !isSuperAdmin) {
            throw new ForbiddenException(
                'Только создатель турнира или SUPER_ADMIN может изменять состав команды',
            );
        }
    }

    async AddRoaster(teamId: number, text: string, user: JwtPayload) {
        if (!teamId) {
            throw new BadRequestException('ID команды не передан');
        }
        const team = await this.prisma.team.findUnique({
            where: { id: teamId },
            include: {
                members: true,
                tournament: true,
            },
        });

        if (!team) {
            throw new BadRequestException('Команда не найдена');
        }

        const tournament = team.tournament;
        this.assertCanEdit(tournament, user);

        const countOfMembers = team.members.length;

        if (countOfMembers > 0) {
            throw new BadRequestException('Заявка была уже заполнена');
        }

        if (tournament?.status === 'FINISHED') {
            throw new BadRequestException('Турнир завершен');
        }

        const lines = text
            .split('\n')
            .map(line => line.trim())
            .filter(line => line.length > 0);

        if (lines.length < 4) {
            throw new BadRequestException('Минимальное число игроков в ростере: 4');
        }
        if (lines.length > 16) {
            throw new BadRequestException('Максимальное число игроков в ростере: 16');
        }

        const normalizedNames = lines.map(line => {
            const parts = line.split(/\s+/);

            if (parts.length < 2) {
                throw new BadRequestException(
                    `Неверный формат: "${line}". Укажите фамилию и инициалы (например, "Петров А.А.")`,
                );
            }

            const surname = parts[0];
            if (!/^[А-ЯЁ][а-яё]+$/.test(surname)) {
                throw new BadRequestException(
                    `Неверная фамилия: "${surname}" в строке "${line}". Фамилия должна начинаться с заглавной буквы и состоять из кириллицы.`,
                );
            }

            const initialsRaw = parts.slice(1).join('');

            if (!/^([А-ЯЁ]\.){1,2}$/.test(initialsRaw)) {
                throw new BadRequestException(
                    `Неверные инициалы: "${initialsRaw}" в строке "${line}". Инициалы должны быть в формате "А." или "А.А." (заглавная буква + точка).`,
                );
            }
            return `${surname} ${initialsRaw}`;
        });

        const uniqueNames = new Set(normalizedNames);
        if (uniqueNames.size !== normalizedNames.length) {
            throw new BadRequestException('В ростере есть дублирующиеся игроки');
        }

        await this.prisma.teamMember.createMany({
            data: normalizedNames.map(playerName => ({
                teamId,
                playerName,
            })),
        });

        return { message: 'Ростер успешно добавлен' };
    }

    async deleteMember(memberId: number, user: JwtPayload) {
        const member = await this.prisma.teamMember.findUnique({
            where: { id: memberId },
            include: {
                team: {
                    include: { tournament: true },
                },
            },
        });

        if (!member) {
            throw new NotFoundException('Игрок не найден');
        }

        this.assertCanEdit(member.team?.tournament, user);

        if (member.team?.tournament?.status === 'FINISHED') {
            throw new BadRequestException('Турнир завершен, удаление игроков запрещено');
        }

        await this.prisma.teamMember.delete({
            where: { id: memberId },
        });

        return { message: 'Игрок успешно удален' };
    }

    async addPlayer(teamId: number, playerName: string, user: JwtPayload) {
        if (!teamId) {
            throw new BadRequestException('ID команды не передан');
        }

        const team = await this.prisma.team.findUnique({
            where: { id: teamId },
            include: { tournament: true, members: true },
        });

        if (!team) {
            throw new BadRequestException('Команда не найдена');
        }

        this.assertCanEdit(team.tournament, user);

        if (team.tournament?.status === 'FINISHED') {
            throw new BadRequestException('Турнир завершен, добавление игроков запрещено');
        }

        const namePattern = /^[А-ЯЁ][а-яё]+\s+[А-ЯЁ]\.[А-ЯЁ]\.$/;
        const cleanName = playerName.trim();

        if (!namePattern.test(cleanName)) {
            throw new BadRequestException(
                'Неверный формат имени. Используйте формат: Фамилия И.И. (например, Петров А.А.)',
            );
        }

        const existingMember = team.members.find(
            m => m.playerName.toLowerCase() === cleanName.toLowerCase(),
        );
        if (existingMember) {
            throw new BadRequestException('Этот игрок уже есть в составе команды');
        }

        await this.prisma.teamMember.create({
            data: {
                teamId,
                playerName: cleanName,
            },
        });

        return { message: 'Игрок успешно добавлен' };
    }
}