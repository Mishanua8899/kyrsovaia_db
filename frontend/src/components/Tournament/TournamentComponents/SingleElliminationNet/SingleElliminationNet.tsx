import { useTableMethods } from "../../../../hooks/useTableMethods"
import { NavLink } from "react-router-dom";
import type { Tournament, TournamentRound } from "../../../../types"
import { useModal } from "../../../Modals/ModalContext";
import styles from "./SingleElliminationNet.module.css"

type Props = {
    tournament: Tournament,
    onMatchUpdate?: () => void,
    isOwner: boolean
}

export function SingleEliminationNet({ tournament, onMatchUpdate, isOwner }: Props) {
    const rounds: TournamentRound[] = tournament.rounds || []
    const { openModal } = useModal()
    const { handleOpenFillMatch } = useTableMethods(() => { }, openModal, onMatchUpdate)

    return (
        <div className={styles.playoffTable}>
            <div className={styles.playoffTableContent}>
                {rounds.map((round) => (
                    <div key={round.id} className={styles.playoffTableTour}>
                        <div className={styles.playoffTableGroup}>
                            {round.matches?.map((match) => {
                                // Определяем победителя для подсветки
                                const isTeam1Winner = match.winnerId === match.team1Id;
                                const isTeam2Winner = match.winnerId === match.team2Id;

                                return (
                                    <div key={match.id} className={styles.playoffTablePair}>

                                        {/* --- Строка Команды 1 --- */}
                                        <div className={`${styles.playoffTeamRow} ${isTeam1Winner ? styles.winner : ''}`}>
                                            <div className={styles.playoffTableLeftTeam}>
                                                {match.team1 ? (
                                                    <NavLink
                                                        to={`/tournaments/team/${match.team1.id}`}
                                                        style={{ textDecoration: "none", color: "inherit" }}
                                                    >
                                                        {match.team1.name}
                                                    </NavLink>
                                                ) : (
                                                    <span className={styles.tbd}>Ожидается...</span>
                                                )}
                                            </div>

                                            {match.team1Score != null ? (
                                                <NavLink to={`/matches/${match.id}`} style={{ textDecoration: "none" }}>
                                                    <div className={styles.scoredGoals}>{match.team1Score}</div>

                                                </NavLink>) : isOwner && match.team1Id && match.team2Id ? (
                                                    <button
                                                        className={styles.editScoreBtn}
                                                        onClick={() => handleOpenFillMatch(match)}
                                                        title="Заполнить счет"
                                                    >
                                                        +
                                                    </button>
                                                ) : (
                                                <div className={styles.scoredGoals}></div>
                                            )}
                                        </div>

                                        {/* --- Строка Команды 2 --- */}
                                        <div className={`${styles.playoffTeamRow} ${isTeam2Winner ? styles.winner : ''}`}>
                                            <div className={styles.playoffTableRightTeam}>
                                                {match.team2 ? (
                                                    <NavLink
                                                        to={`/tournaments/team/${match.team2.id}`}
                                                        style={{ textDecoration: "none", color: "inherit" }}
                                                    >
                                                        {match.team2.name}
                                                    </NavLink>
                                                ) : (
                                                    <span className={styles.tbd}>Ожидается...</span>
                                                )}
                                            </div>

                                            {match.team2Score != null ? (
                                                <NavLink to={`/matches/${match.id}`} style={{ textDecoration: "none" }}>
                                                    <div className={styles.scoredGoals}>{match.team2Score}</div>

                                                </NavLink>
                                            ) : isOwner && match.team1Id && match.team2Id ? (
                                                <button
                                                    className={styles.editScoreBtn}
                                                    onClick={() => handleOpenFillMatch(match)}
                                                    title="Заполнить счет"
                                                >
                                                    +
                                                </button>
                                            ) : (
                                                <div className={styles.scoredGoals}></div>
                                            )}
                                        </div>

                                    </div>
                                )
                            })}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}