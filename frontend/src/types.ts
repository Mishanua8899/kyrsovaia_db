/* --- то что с бэка приходит --- */

export interface Tournament {
    id: number;
    title: string;
    type: string;
    status: string | null;
    sportType: string;
    maxParticipants: number;
    creatorId: number;
    createdAt: string;

    creator?: User;
    teams?: Team[];
    rounds?: TournamentRound[];
}

export interface User {
    id: number;
    nickname: string;
    email: string;
    createdAt: Date;
    role: string;
    tournaments?: Tournament[];
}



export interface Team {
    id: number;
    name: string;
    tournamentId: number;
    createdAt: string;

    tournament?: Tournament;
    members?: TeamMember[];

    matchesAsTeam1?: TournamentMatch[];
    matchesAsTeam2?: TournamentMatch[];
    matchesWon?: TournamentMatch[];
}

export interface TeamMember {
    id: number;
    teamId: number;
    playerName: string;

    team?: Team;
    stats?: MatchPlayerStat[];
}

export interface MatchPlayerStat {
    matchId: number;
    playerId: number;
    goalsScored: number;

    match?: TournamentMatch;
    player?: TeamMember;
}

export interface TournamentRound {
    id: number;
    tournamentId: number;
    roundNumber: number;
    name: string;

    tournament?: Tournament;
    matches?: TournamentMatch[];
}

export interface TournamentMatch {
    id: number;
    roundId: number;
    matchNumberInRound: number;

    team1Id: number | null;
    team2Id: number | null;

    team1Score: number | null;
    team2Score: number | null;

    winnerId: number | null;

    nextMatchId: number | null;
    nextMatchSlot: string | null;

    scheduledAt: string | null;

    round?: TournamentRound;

    team1?: Team | null;
    team2?: Team | null;
    winner?: Team | null;

    nextMatch?: TournamentMatch | null;
    previousMatches?: TournamentMatch[];

    playerStats?: MatchPlayerStat[];
}


/*---------------------------*/

export interface JwtPayload {
    userId: number;
    nickname: string;
    role: string;
    iat: number;
    exp: number;
}

export interface Standings {
    teamId: number;
    played: number;
    won: number;
    drawn: number;
    lost: number;
    goalsFor: number;
    goalsAgainst: number;
    points: number;
    goalDifference: number;
}

export interface TeamMember {
    id: number;
    playerName: string;
}

export interface PlayerStat {
    id: number;
    matchId: number;
    playerId: number;
    goalsScored: number;
    player: TeamMember; 
}

export interface MatchData {
    id: number;
    team1Score: number | null;
    team2Score: number | null;
    team1: {
        id: number;
        name: string;
        members: TeamMember[]; 
    } | null;
    team2: {
        id: number;
        name: string;
        members: TeamMember[];
    } | null;
    playerStats: PlayerStat[]; 
    round: {
        tournament: Tournament;
    };
}


