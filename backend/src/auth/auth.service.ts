import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { UsersService } from '../users/users.service.js';

@Injectable()
export class AuthService {

    constructor(
        private readonly userService: UsersService,
        private jwtService: JwtService
    ) { }

    async signIn(email: string, password: string): Promise<{ access_token: string }> {
        const user = await this.userService.findOne(email);
        if (!user) {
            throw new UnauthorizedException('Неверный email или пароль');
        }
        const passwordMatches = await bcrypt.compare(password, user.passwordHash);

        if (!passwordMatches) {
            throw new UnauthorizedException('Неверный email или пароль');
        }

        const payload = { 
            userId: Number(user.id), 
            nickname: user.nickname,
            role: user.role
        };
        return {
            access_token: await this.jwtService.signAsync(payload),
        };
    }
}