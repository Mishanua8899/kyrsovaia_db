import { useParams } from "react-router-dom"
import { useTeam } from "../../hooks/useTeam"
import deleteImg from "../../icons/icons8-крестик-78 2.png"
import styles from "./Team.module.css"
import userLogo from "../../icons/icons8-пользователь-64 1.png"
import { useTournament } from "../../hooks/useTournament"
import { TournamentCard } from "../Tournaments/TournamentCard/TournamentCard"
import { useModal } from "../Modals/ModalContext"
import { useOwnerChecker } from "../../hooks/useOwnerChecker"
import { useAuth } from "../../context/AuthContext"

export function Team() {
    const { id } = useParams<{ id: string }>()
    const { user } = useAuth()
    const { team, isLoading, formatDate, refetch, handleDeleteMember } = useTeam(id)
    const { openModal } = useModal()

    const tournamentId: string | undefined = team?.tournamentId.toString();
    const { tournament } = useTournament(tournamentId)

    const { isOwner } = useOwnerChecker(user?.id, tournament?.creatorId, user?.role)

    if (!tournament) {
        return;
    }

    if (!id) {
        return <div className={styles.error}>Ошибка: ID команды отсутствует в URL</div>
    }

    if (isLoading) {
        return <div className={styles.loading}>Загрузка...</div>
    }

    if (!team) {
        return <div className={styles.error}>Команда не найдена</div>
    }

    const hasMembers = team.members && team.members.length > 0

    return (
        <div className={styles.teamContainer}>
            <div className={styles.PlayerListBlock}>
                <div className={styles.Header}>
                    <h2 className={styles.teamTitle}>{team.name}</h2>

                    {hasMembers && isOwner && tournament.status !== "FINISHED" && (
                        <button className={styles.addPlayerBtn} onClick={() => openModal("add player", { teamId: team.id, onSuccess: refetch })}>Добавить игрока</button>
                    )}
                    
                    {!hasMembers && isOwner && tournament.status !== "FINISHED" &&(
                        <button className={styles.addPlayerBtn} onClick={() => openModal("add roaster", { teamId: team.id, onSuccess: refetch })}>Заполнить заявку</button>
                    )}
                </div>
                <div className={styles.playersList}>
                    {team.members?.map((member) => (
                        <div key={member.id} className={styles.playerRow}>
                            <div className={styles.playerIcon}>
                                <img src={userLogo} alt="" width={25} height={25} />
                            </div>
                            <div className={styles.playerName}>
                                {member.playerName}
                            </div>
                            {isOwner && (
                                <button 
                                    className={styles.deleteButton}
                                    onClick={() => handleDeleteMember(member.id)}
                                    title="Удалить игрока"
                                >
                                    <img src={deleteImg} alt="Удалить" />
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            </div>


            <div className={styles.tournamentBlock}>
                <h2 className={styles.tournamentHeader}>Участие в турнире</h2>
                <TournamentCard tournament={tournament} formatDate={formatDate} isDeletable={false}/>
            </div>
        </div>

    )
}