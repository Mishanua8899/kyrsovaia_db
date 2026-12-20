import { useEffect, useState, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import type { Standings, Tournament as TournamentType } from "../types";
export function useTournament(id: string | undefined) {
    const navigate = useNavigate();
    const [newTeamName, setNewTeamName] = useState("");

    const [tournament, setTournament] = useState<TournamentType | null>(null);
    const [standings, setStandings] = useState<Standings[]>([]);

    const fetchTournament = async () => {
        if (!id) {
            return;
        }

        try {
            refetch()
        } catch (error) {
            console.error("Ошибка при получении турнира:", error);
        }
    };

    useEffect(() => {
        fetchTournament();
        getStandings();
    }, [id]);




    const handleStartTournament = async () => {
        if (!tournament) return
        try {
            await axios.post(`http://localhost:3000/api/tournaments/${tournament.id}/start`);

            refetch();
        }
        catch (err) {
            console.error(err)
        }
    }

    const handleEndTournament = useCallback(async () => {
        if (!tournament) return;
        try {
            await axios.patch(`http://localhost:3000/api/tournaments/${tournament.id}/end`);
        } catch (err) {
            console.error(err);
        }
    }, [tournament?.id]);

    const getStandings = async () => {
        if (!id) {
            return;
        }
        try {
            const response = await axios.get(`http://localhost:3000/api/tournament-stats/${id}`)
            console.log(response.data)
            setStandings(response.data);
        }
        catch (err) {
            console.error(err)
        }
    }


    const getCountMatchesInTournament = useMemo(() => {
        if (!tournament?.rounds) return { played: 0, total: 0 };
        let played = 0;
        let total = 0;
        for (const round of tournament.rounds) {
            for (const match of round.matches ?? []) {
                total++;
                if (match.team1Score !== null && match.team2Score !== null) {
                    played++;
                }
            }
        }
        return { played, total };
    }, [tournament?.rounds]);



    const refetch = useCallback(async () => {
        if (!id) return null;

        try {
            const responseTournament =
                await axios.get<TournamentType>(
                    `http://localhost:3000/api/tournaments/${id}`
                );

            setTournament(responseTournament.data);

            const responseStats = await axios.get(
                `http://localhost:3000/api/tournament-stats/${id}`
            );

            setStandings(responseStats.data);

            return responseTournament.data;
        } catch (err) {
            console.error("Ошибка при рефетче:", err);
            return null;
        }
    }, [id]);

    const handleAddTeam = useCallback(async () => {
        if (!newTeamName.trim() || !id) return;
        try {
            await axios.post("http://localhost:3000/api/teams/create", {
                name: newTeamName.trim(),
                tournamentId: parseInt(id, 10),
            });
            refetch();
        } catch (err) {
            console.log(err);
        }
    }, [newTeamName, id, refetch]);

    const handleDeleteTournament = useCallback(async () => {
        if (!id) return;
        try {
            await axios.delete(`http://localhost:3000/api/tournaments/delete/${id}`);
            navigate("/tournaments", { replace: true });
        } catch (err) {
            console.error("Ошибка при удалении турнира:", err);
        }
    }, [id, navigate]);

    const handleMatchUpdate = useCallback(async () => {
        const updatedTournament = await refetch();

        if (!updatedTournament) return;

        const matches =
            updatedTournament.rounds?.flatMap(
                round => round.matches ?? []
            ) ?? [];

        const allMatchesPlayed =
            matches.length > 0 &&
            matches.every(
                match =>
                    match.team1Score !== null &&
                    match.team2Score !== null
            );

        if (
            allMatchesPlayed &&
            updatedTournament.status === "IN_PROGRESS"
        ) {
            await axios.patch(
                `http://localhost:3000/api/tournaments/${updatedTournament.id}/end`
            );

            await refetch();
        }
    }, [refetch]);

    return {
        tournament,
        standings,
        newTeamName,
        refetch,
        setNewTeamName,
        handleAddTeam,
        handleStartTournament,
        handleMatchUpdate,
        handleDeleteTournament,
        getCountMatchesInTournament,
    }
}