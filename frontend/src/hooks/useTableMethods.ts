import axios from "axios";
export function useTableMethods(onDeleteTeam?: any, openModal?: any, onMatchUpdate?: any)
{
    const handleDeleteTeam = async (teamId: number, teamName: string) => {
        if (!window.confirm(`Вы уверены, что хотите удалить команду "${teamName}"?`)) {
            return;
        }

        try {
            await axios.delete(`http://localhost:3000/api/teams/${teamId}`);

            if (onDeleteTeam) {
                onDeleteTeam();
            }
        } catch (error) {
            console.error("Ошибка при удалении команды:", error);
            alert("Не удалось удалить команду. Возможно, турнир уже начался.");
        }
    };

    const handleOpenFillMatch = (match: any) => {
        openModal('fill match', {
            matchId: match.id,
            firstTeamName: match.team1?.name || 'TBD', 
            secondTeamName: match.team2?.name || 'TBD',
            onSuccess: onMatchUpdate 
        });
    };

    return {
        handleDeleteTeam,
        handleOpenFillMatch
    }
}