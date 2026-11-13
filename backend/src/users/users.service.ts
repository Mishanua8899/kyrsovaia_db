import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';
import { CreateUserDto } from './users.dto.js';
import * as bcrypt from 'bcrypt';
import { TournamentMatch, User } from '../generated/prisma/client.js';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class UsersService {

    constructor(
        private readonly prisma: PrismaService,
        private jwtService: JwtService
    ) { }

    async create(dto: CreateUserDto) {

        const existingUser = await this.findOne(dto.email);

        if (existingUser) {
            throw new ConflictException(
                'Пользователь с таким email уже существует',
            );
        }

        const passwordHash = await bcrypt.hash(dto.password, 10);

        const user = await this.prisma.user.create({
            data: {
                nickname: dto.nickname,
                email: dto.email,
                passwordHash,
            },
        });

        const payload = {
            userId: user.id,
            nickname: user.nickname,
            role: user.role,
        };

        return {
            access_token: await this.jwtService.signAsync(payload),
        };
    }

    async findOne(email: string): Promise<User | null> {
        return this.prisma.user.findUnique({
            where: {
                email,
            },
        });
    }

    async findById(id: number): Promise<User | null> {
        return this.prisma.user.findUnique({
            where:{
                id: id
            }
        })
    }
}
