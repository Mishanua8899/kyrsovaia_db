import type { Team } from "../../../../types";
import { NavLink } from 'react-router-dom';
import styles from "./ListTeams.module.css";
import deleteImg from "../../../../icons/icons8-крестик-78.png"
import { useTableMethods } from "../../../../hooks/useTableMethods";


type ListTeamsProps = {
    teams: Team[] | undefined;
    onDeleteTeam: (teamId: number) => void;
    isOwner: boolean;
};

export function ListTeams({ teams, onDeleteTeam, isOwner }: ListTeamsProps) {
    const { handleDeleteTeam } = useTableMethods(onDeleteTeam)
    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h2>Список команд</h2>
            </div>

            {teams?.map((team, index) => (
                <div key={team.id} className={styles.team}>
                    <div className={styles.teamRow}>
                        <p className={styles.number}>{index + 1}</p>
                        <NavLink className={styles.NavLink} to={`/tournaments/team/${team.id}`}><span className={styles.teamName}>{team.name}</span></NavLink>
                    </div>
                    {isOwner &&
                        <button className={styles.deleteButton}>
                            <img src={deleteImg} alt="" onClick={() => handleDeleteTeam(team.id, team.name)} />
                        </button>
                    }
                </div>
            ))}
        </div>
    );
}