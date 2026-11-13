import { IsEnum, IsInt, IsNumber, IsString, Max, Min } from "class-validator";
import { SportType, TournamentStatus, TournamentType } from '../generated/prisma/client.js';

export class CreateTournamentDTO {
    @IsString()
    title: string;
    @IsEnum(TournamentType, {
        message: 'Тип турнира должен быть SINGLE_ELIMINATION или CHAMPIONSHIP'
    })
    type: TournamentType;
    @IsEnum(SportType, {
        message: 'Неверный тип спорта'
    })
    sportType: SportType;
    @IsInt()
    @Min(4)
    @Max(64) 
    maxParticipants: number;

}

export type TournamentUpdateDTO = Partial<CreateTournamentDTO>