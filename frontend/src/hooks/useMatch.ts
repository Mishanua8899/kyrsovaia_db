import axios from "axios";
import { useState, useEffect, useCallback } from "react";
import { type MatchData } from "../types";
import { useModal } from '../components/Modals/ModalContext';

export function useMatch(id: string | undefined) {
    const { openModal } = useModal();
    const [match, setMatch] = useState<MatchData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const refetchMatch = useCallback(async () => {
        if (!id) return;
        
        setIsLoading(true);
        setError(null);
        try {
            const response = await axios.get(`http://localhost:3000/api/matches/getById/${id}`);
            setMatch(response.data);
        } catch (err: any) {
            setError(err.response?.data?.message || err.message || "Ошибка загрузки матча");
        } finally {
            setIsLoading(false);
        }
    }, [id]); 

    useEffect(() => {
        refetchMatch();
    }, [refetchMatch]);

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("ru-RU");
    };

    const handleOpenProtocolModal = () => {
        if (!match) return; 

        openModal('add match protocol', {
            matchId: match.id,
            firstTeamName: match.team1?.name || 'Команда 1',
            secondTeamName: match.team2?.name || 'Команда 2',
            onSuccess: () => {
                refetchMatch(); 
            },
        });
    };

    const handleOpenUpdateMatch = () => {
        if (!match) return;

        openModal('fill match', { 
            matchId: match.id,
            firstTeamName: match.team1?.name || 'Команда 1',
            secondTeamName: match.team2?.name || 'Команда 2',
            onSuccess: () => {
                refetchMatch(); 
            },
        });
    };

    return {
        match,
        isLoading,
        error,
        formatDate,
        handleOpenProtocolModal,
        handleOpenUpdateMatch, 
        refetchMatch,
    };
}