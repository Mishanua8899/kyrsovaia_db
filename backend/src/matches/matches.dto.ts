import { IsInt, Max, Min } from 'class-validator';

export class UpdateMatchDTO {
    @IsInt()
    @Min(0)
    @Max(150)
    team1Score: number;

    @IsInt()
    @Min(0)
    @Max(150)
    team2Score: number;
}