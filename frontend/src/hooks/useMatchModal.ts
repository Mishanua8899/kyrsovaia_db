import { useState } from "react";
import axios from "axios";

export function useMatchModal(onClose: () => void, matchId: number, onSuccess?: () => void)
{
    const [score1, setScore1] = useState<string>("");
    const [score2, setScore2] = useState<string>("");
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        const s1 = parseInt(score1, 10);
        const s2 = parseInt(score2, 10);

        if (isNaN(s1) || isNaN(s2) || s1 < 0 || s2 < 0) {
            setError("Пожалуйста, введите корректные неотрицательные числа");
            return;
        }

        setIsLoading(true);
        try {
            await axios.patch(`http://localhost:3000/api/matches/${matchId}`, {
                team1Score: s1,
                team2Score: s2,
            });
            
            setScore1("");
            setScore2("");
            onSuccess?.();
            onClose();
        } catch (err: any) {
            console.error("Ошибка при сохранении результата:", err);
            setError(err.response?.data?.message || "Не удалось сохранить результат матча");
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleClose = () => {
        setScore1("");
        setScore2("");
        setError(null);
        onClose();
    };
    return{
        score1,
        score2,
        error,
        isLoading, 
        handleSubmit, 
        handleClose,
        setScore1, 
        setScore2
    }
}