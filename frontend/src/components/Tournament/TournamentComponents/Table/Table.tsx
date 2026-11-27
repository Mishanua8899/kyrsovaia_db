import styles from "./Table.module.css";
import { NavLink } from 'react-router-dom';
import { useModal } from "../../../Modals/ModalContext";
import { useTableMethods } from "../../../../hooks/useTableMethods";
import type { Team, TournamentRound, TournamentMatch, Standings } from "../../../../types";
import exitLogo from "../../../../icons/icons8-крестик-78.png";

interface TableProps {
    tournament: any;
    standigs: Standings[];
    onDeleteTeam: (teamId: number) => void;
    isOwner: boolean;
    onMatchUpdate?: () => void;
}

export function Table({ tournament, standigs = [], onDeleteTeam, isOwner, onMatchUpdate }: TableProps) {
    const { openModal } = useModal();
    const teams: Team[] = tournament.teams || [];
    const rounds: TournamentRound[] = tournament.rounds || [];
    const isRegistration = tournament.status === "REGISTRATION";
    const isFinished = tournament.status === "FINISHED";
    const { handleDeleteTeam, handleOpenFillMatch } = useTableMethods(onDeleteTeam, openModal, onMatchUpdate);

    const allMatches: TournamentMatch[] = rounds.flatMap(round => round.matches || []);

    const findMatch = (team1Id: number, team2Id: number): TournamentMatch | undefined => {
        return allMatches.find(
            m => (m.team1Id === team1Id && m.team2Id === team2Id) ||
                (m.team1Id === team2Id && m.team2Id === team1Id)
        );
    };

    const getPrizeClass = (place: number): string => {
        if (place === 1) return styles.prizeFirst;
        if (place === 2) return styles.prizeSecond;
        if (place === 3) return styles.prizeThird;
        return '';
    };

    return (
        <div className={styles.tableContainer}>
            <table className={styles.table}>
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Команда</th>
                        {teams.map((team, index) => (
                            <th key={team.id} className={styles.matchHeader}>
                                {index + 1}
                            </th>
                        ))}
                        <th className={styles.place}>Место</th>
                        <th className={styles.points}>Очки</th>
                    </tr>
                </thead>
                <tbody>
                    {teams.map((team, rowIndex) => {
                        const standing = standigs.find((standing) => team.id === standing.teamId);
                        const standingIndex = standigs.findIndex((standing) => team.id === standing.teamId) == -1 ? 0 : standigs.findIndex((standing) => team.id === standing.teamId) + 1;
                        const prizeClass = isFinished && standingIndex > 0 ? getPrizeClass(standingIndex) : '';

                        const diff = standing?.goalDifference || 0;
                        const diffClass = diff > 0 ? styles.diffPositive : diff < 0 ? styles.diffNegative : '';
                        return (
                            <tr
                                key={team.id}
                                className={`${styles.tr} ${prizeClass}`}
                            >
                                <td className={styles.tdNumber}>{rowIndex + 1}</td>
                                <td className={styles.tdTeam}>
                                    <NavLink to={`/tournaments/team/${team.id}`} className={styles.teamLink}>
                                        <div className={styles.teamName}>
                                            {team.name}
                                        </div>

                                        {standing && (
                                            <div className={styles.teamStats}>
                                                <span>{standing.goalsFor}-{standing.goalsAgainst}</span>
                                                <span className={styles.dot}>•</span>
                                                <span className={diffClass}>
                                                    {diff > 0 ? '+' : ''}{diff}
                                                </span>
                                            </div>
                                        )}
                                    </NavLink>
                                    {isOwner && isRegistration && (
                                        <button
                                            className={styles.deleteBtn}
                                            onClick={() => handleDeleteTeam(team.id, team.name)}
                                            title="Удалить команду"
                                        >
                                            <img src={exitLogo} alt="Удалить" />
                                        </button>
                                    )}
                                </td>



                                {teams.map((opponent, colIndex) => {
                                    if (rowIndex === colIndex) {
                                        return <td key={opponent.id} className={styles.selfMatch}></td>;
                                    }

                                    const match = findMatch(team.id, opponent.id);
                                    const isTeam1 = match?.team1Id === team.id;

                                    const teamScore = isTeam1 ? match?.team1Score : match?.team2Score;
                                    const opponentScore = isTeam1 ? match?.team2Score : match?.team1Score;

                                    const isPlayed = teamScore !== null && opponentScore !== null;
                                    const isClickable = isOwner && !isRegistration && match && !isPlayed;

                                    return (
                                        <td
                                            key={opponent.id}
                                            className={isPlayed ? styles.tdScorePlayed : styles.tdScorePending}
                                            style={{
                                                cursor: isClickable ? 'pointer' : 'default'
                                            }}
                                            onClick={() => {
                                                if (isClickable && match) {
                                                    handleOpenFillMatch(match);
                                                }
                                            }}
                                        >
                                            {isRegistration ? (
                                                <span>—</span>
                                            ) : match ? (
                                                isPlayed ? (
                                                    <NavLink
                                                        to={`/matches/${match.id}`}
                                                        style={{ color: 'inherit', textDecoration: 'none' }}
                                                    >
                                                        <strong>{teamScore}:{opponentScore}</strong>
                                                    </NavLink>
                                                ) : (
                                                    <span>ввести</span>
                                                )
                                            ) : (
                                                <span>—</span>
                                            )}
                                        </td>
                                    );
                                })}

                                <td className={styles.tdRank}>{standingIndex}</td>
                                <td className={styles.tdPoints}>{standing?.points}</td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </div>
    );
}