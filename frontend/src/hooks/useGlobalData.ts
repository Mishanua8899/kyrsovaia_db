import type { Tournament, TournamentMatch } from '../types';
import axios from 'axios';
import { useState, useEffect } from 'react';
export function useGlobalData() {
    const [tournaments, setTournaments] = useState<Tournament[]>([]);
    const [teamsCount, setTeamsCount] = useState(0);
    const [matchesCount, setMatchesCount] = useState(0);
    useEffect(() => {
    
        const getTeamsCount = async () => {
            try {
                const response = await axios.get<Tournament[]>("http://localhost:3000/api/tournaments");
                setTournaments(response.data);

                const totalTeams = response.data.reduce(
                    (acc, curr: any) => acc + (curr._count?.teams || 0),
                    0
                );
                setTeamsCount(totalTeams);
            } catch (e) {
                console.error("Ошибка при получении турниров:", e);
            }
        };

        const getMatchesCount = async () => {
            try {
                const response = await axios.get<TournamentMatch[]>(
                    `http://localhost:3000/api/matches/getAll`
                );
                setMatchesCount(response.data.length);
            } catch (err) {
                console.error("Ошибка при получении матчей:", err);
            }
        };

        getTeamsCount();
        getMatchesCount();

    }, []);

    return {
        tournaments, 
        teamsCount,
        matchesCount
    }
}