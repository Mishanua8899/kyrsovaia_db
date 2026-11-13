import { useState, useEffect } from 'react';
import type { Tournament, TournamentMatch } from '../types';
import axios from 'axios';

export function useProfileData(user:any) {
    const [tournaments, setTournaments] = useState<Tournament[]>([]);
    const [teamsCount, setTeamsCount] = useState(0);
    const [matchesCount, setMatchesCount] = useState(0);

    useEffect(() => {
        if (!user?.id) {
            return;
        }

        const getTeamsCount = async () => {
            try {
                const token = localStorage.getItem("access_token");
                
                const response = await axios.get<Tournament[]>(
                    "http://localhost:3000/api/tournaments/my",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );
                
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
                    `http://localhost:3000/api/matches/get/${user.id}`
                );
                setMatchesCount(response.data.length);
            } catch (err) {
                console.error("Ошибка при получении матчей:", err);
            }
        };

        getTeamsCount();
        getMatchesCount();
    }, [user?.id]);

    return {
        tournaments,
        teamsCount,
        matchesCount
    }
}