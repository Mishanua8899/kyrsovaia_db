import { useParams } from "react-router-dom";
import { TournamentCard } from "../Tournaments/TournamentCard/TournamentCard";
import styles from "./Match.module.css";
import { useMatch } from "../../hooks/useMatch";

export function Match() {
  const { id } = useParams();
  const {match, isLoading, error, formatDate} = useMatch(id);

  if (isLoading) return <div className={styles.center}>Загрузка...</div>;
  if (error || !match) return <div className={styles.center}>{error || "Ошибка"}</div>;

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Информация о матче</h1>

      <div className={styles.scoreBoard}>
        <div className={styles.teamBlock}>
          <div className={styles.teamName}>{match.team1?.name || "TBD"}</div>
        </div>
        
        <div className={styles.score}>
          {match.team1Score ?? 0} : {match.team2Score ?? 0}
        </div>
        
        <div className={styles.teamBlock}>
          <div className={styles.teamName}>{match.team2?.name || "TBD"}</div>
        </div>
      </div>

      <button className={styles.protocolBtn}>
        Заполнить протокол
      </button>

      <div className={styles.tournamentSection}>
        <h2 className={styles.tournamentTitle}>Турнир</h2>
        {match.round?.tournament ? (
          <div className={styles.cardWrapper}>
            <TournamentCard 
              tournament={match.round.tournament} 
              formatDate={formatDate} 
            />
          </div>
        ) : (
          <p>Информация о турнире недоступна</p>
        )}
      </div>
    </div>
  );
}