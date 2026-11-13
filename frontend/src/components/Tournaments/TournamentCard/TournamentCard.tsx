import { NavLink } from "react-router-dom";
import styles from "../Tournaments.module.css";
import type { Tournament } from "../../../types";

type Props = {
    tournament: Tournament;
    formatDate: (dateString: string) => string;
};

export function TournamentCard({ tournament, formatDate }: Props) {
    return (
        <NavLink
            to={`/tournaments/${tournament.id}`}
            className={styles.tournamentCard}
        >
            <div className={styles.cardHeader}>
                <h3 className={styles.cardTitle}>
                    {tournament.title}
                </h3>

                <span className={styles.cardFormat}>
                    {tournament.status === "REGISTRATION" && "Регистрация"}
                    {tournament.status === "IN_PROGRESS" && "Идет"}
                    {tournament.status === "FINISHED" && "Завершен"}
                </span>
            </div>

            <div className={styles.cardBody}>
                <div className={styles.cardInfo}>
                    <span>{tournament.type === "CHAMPIONSHIP" && "Чемпионат"}
                        {tournament.type === "SINGLE_ELIMINATION" && "Плейофф"}</span>

                    <span>•</span>

                    <span>
                        {tournament.maxParticipants} участников
                    </span>

                    <span>•</span>

                    <span>
                        {formatDate(tournament.createdAt)}
                    </span>
                </div>
            </div>
        </NavLink>
    );
}