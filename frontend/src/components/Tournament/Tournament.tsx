import { useParams } from "react-router-dom";
import styles from "./Tournament.module.css";
import { useOwnerChecker } from "../../hooks/useOwnerChecker";
import { useAuth } from "../../context/AuthContext";
import { useTournament } from "../../hooks/useTournament";
import { ListTeams } from "./TournamentComponents/ListTeams/ListTeams";
import { Table } from "./TournamentComponents/Table/Table";
import { SingleEliminationNet } from "./TournamentComponents/SingleElliminationNet/SingleElliminationNet";
import footLogo from "../../icons/icons8-футбольный-мяч-50 1.png"
import basketLogo from "../../icons/free-icon-basketball-ball-variant-33838.png"

export function Tournament() {
    const { id } = useParams<{ id: string }>();
    const { user } = useAuth();
    const { tournament, standings, newTeamName, refetch, setNewTeamName, handleAddTeam, handleMatchUpdate, handleStartTournament, getCountMatchesInTournament } = useTournament(id)

    const { isOwner } = useOwnerChecker(user?.id ?? 0, tournament?.creatorId ?? 0, user?.role);

    if (!tournament) {
        return <div>Загрузка...</div>;
    }

    return (
        <main className={styles.page}>
            <div className={styles.container}>
                <h1 className={styles.title}>
                    {tournament.title}
                </h1>

                <div className={styles.info}>
                    <div className={styles.infoItem}>
                        <span className={styles.sportIcon}>
                            {tournament.sportType === "FOOTBALL" &&
                                <img src={footLogo} alt="" width={25} height={25} />
                            }

                            {tournament.sportType === "BASKETBALL" &&
                                <img src={basketLogo} alt="" width={25} height={25} />
                            }

                        </span>
                        <span className={styles.sportType}>
                            {tournament.sportType === "BASKETBALL" && "Баскетбол"}
                            {tournament.sportType === "FOOTBALL" && "Футбол"}
                        </span>
                    </div>

                    <div className={`${styles.badge} ${styles.formatBadge}`}>
                        {tournament.type === "CHAMPIONSHIP" && "Чемпионат"}
                        {tournament.type === "SINGLE_ELIMINATION" && "Плейофф"}
                    </div>

                    <div className={`${styles.badge} ${styles.statusBadge}`}>
                        {tournament.status === "REGISTRATION" && "Регистрация"}
                        {tournament.status === "IN_PROGRESS" && "Идет"}
                        {tournament.status === "FINISHED" && "Завершен"}
                    </div>
                </div>

                <div className={styles.teamsPanel}>

                    {isOwner && tournament.status === "REGISTRATION" && (
                        <div className={styles.teamInputWrapper}>
                            <input
                                className={styles.teamInput}
                                type="text"
                                placeholder="Название команды"
                                value={newTeamName}
                                onChange={(e) => setNewTeamName(e.target.value)}

                            />
                            <button
                                className={styles.addButton}
                                type="button"
                                onClick={handleAddTeam}
                                disabled={!newTeamName.trim()}
                            >
                                +
                            </button>
                        </div>
                    )}

                    <span className={styles.teamCount}>
                        {tournament.teams?.length || 0}/
                        {tournament.maxParticipants} команд добавлено
                    </span>
                    {tournament.status === "REGISTRATION" && isOwner && (
                        <button className={styles.startTournamentBtn} onClick={handleStartTournament}>Начать турнир</button>
                    )}
                    {tournament.status === "IN_PROGRESS" &&
                        <span className={styles.matchesCount}>
                            {getCountMatchesInTournament.played}/{getCountMatchesInTournament.total} матчей сыграно
                        </span>
                    }

                </div>
                {tournament.type === "CHAMPIONSHIP" &&
                    <Table key={tournament.id} standigs={standings} tournament={tournament} onDeleteTeam={refetch} isOwner={isOwner} onMatchUpdate={handleMatchUpdate} />
                }
                {tournament.type === "SINGLE_ELIMINATION" && tournament.status === "REGISTRATION" && (
                    <ListTeams
                        teams={tournament?.teams}
                        onDeleteTeam={refetch}
                        isOwner={isOwner}
                    />
                )}

                {tournament.type === "SINGLE_ELIMINATION" && tournament.status !== "REGISTRATION" && (
                    <SingleEliminationNet tournament={tournament} onMatchUpdate={handleMatchUpdate} isOwner={isOwner} />
                )}

            </div>
        </main>
    );
}