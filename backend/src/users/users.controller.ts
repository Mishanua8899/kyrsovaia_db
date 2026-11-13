import { Controller, Body, Post, Query, Get } from '@nestjs/common';
import { ParseIntPipe } from '@nestjs/common';

import { UsersService } from './users.service.js';
import { CreateUserDto } from './users.dto.js';

@Controller('users')
export class UsersController {

    constructor(
        private readonly usersService: UsersService,
    ) { }

    @Post("create")
    create(@Body() dto: CreateUserDto) {
        return this.usersService.create(dto);
    }

    @Get()
    getById(@Query('id', ParseIntPipe) id: number) {
        return this.usersService.findById(id)
    }
}
