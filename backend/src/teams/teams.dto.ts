import { IsNumber, IsString, MaxLength, MinLength } from "class-validator";

export class CreateTeamDTO {
    @IsString()
    @MinLength(3)
    @MaxLength(32)
    name: string;
    @IsNumber()
    tournamentId: number
}

export class DeleteTeamDTO {
    @IsNumber()
    tournamentId: number;
    @IsNumber()
    teamId: number;
}
