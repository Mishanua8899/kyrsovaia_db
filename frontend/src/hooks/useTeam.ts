import { useState, useEffect, useCallback } from "react"
import type { Team as TeamType } from "../types"
import axios from "axios"

export function useTeam(id: string | undefined) {
    const [team, setTeam] = useState<TeamType | null>(null)
    const [isLoading, setIsLoading] = useState(true)


    const fetchTeam = useCallback(async () => {
        if (!id) {
            console.warn("useTeam: ID команды не передан (undefined). Проверь URL или NavLink.")
            setIsLoading(false)
            return
        }

        axios.get(`http://localhost:3000/api/teams/get/${id}`)
            .then((response) => {
                setTeam(response.data)
            })
            .catch((error) => {
                console.error("Ошибка при загрузке команды:", error)
            })
            .finally(() => {
                setIsLoading(false)
            })
    }, [id])
    useEffect(() => {
        fetchTeam()
    }, [fetchTeam])

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('ru-RU');
    };

    const handleDeleteMember = async (memberId: number) => {
        if (!window.confirm("Вы уверены, что хотите удалить этого игрока из заявки?")) {
            return;
        }

        try {
            await axios.delete(`http://localhost:3000/api/roster/delete/${memberId}`);
            fetchTeam()
        } catch (error: any) {
            console.error("Ошибка при удалении игрока:", error);
            alert(error.response?.data?.message || "Не удалось удалить игрока");
        }
    }

    return { team, isLoading, formatDate, refetch: fetchTeam, handleDeleteMember }
}