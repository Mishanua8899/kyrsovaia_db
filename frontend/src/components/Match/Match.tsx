import { useParams } from "react-router-dom";
import { TournamentCard } from "../Tournaments/TournamentCard/TournamentCard";
import styles from "./Match.module.css";
import { useMatch } from "../../hooks/useMatch";
import { useOwnerChecker } from "../../hooks/useOwnerChecker";
import { useAuth } from "../../context/AuthContext";

export function Match() {
  const { id } = useParams();
  const { match, isLoading, error, formatDate, handleOpenProtocolModal, handleOpenUpdateMatch, refetchMatch } = useMatch(id);
  const { user } = useAuth();
  const { isOwner } = useOwnerChecker(user?.id, match?.round.tournament.creatorId, user?.role);

  if (isLoading) return <div className={styles.center}>Загрузка...</div>;
  if (error || !match) return <div className={styles.center}>{error || "Ошибка"}</div>;

  const getGoalsText = (n: number) => {
    const lastDigit = n % 10;
    const lastTwoDigits = n % 100;
    if (lastDigit === 1 && lastTwoDigits !== 11) return `${n} гол`;
    if ([2, 3, 4].includes(lastDigit) && ![12, 13, 14].includes(lastTwoDigits)) return `${n} гола`;
    return `${n} голов`;
  };

  const team1PlayerIds = new Set(match.team1?.members?.map((m: any) => m.id) || []);
  const team2PlayerIds = new Set(match.team2?.members?.map((m: any) => m.id) || []);

  const team1Stats = match.playerStats?.filter((stat: any) => team1PlayerIds.has(stat.playerId)) || [];
  const team2Stats = match.playerStats?.filter((stat: any) => team2PlayerIds.has(stat.playerId)) || [];

  const isProtocolFilled = match.playerStats && match.playerStats.length > 0;
  
  const isTournamentInProgress = match.round?.tournament?.status === 'IN_PROGRESS';

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Информация о матче</h1>

      <div className={styles.scoreBoard}>
        <div className={styles.teamBlock}>
          <div className={styles.teamName}>{match.team1?.name || "TBD"}</div>
          <div className={styles.statsList}>
            {team1Stats.map((stat: any) => (
              <div key={stat.id} className={styles.statRow}>
                • {stat.player.playerName} - {getGoalsText(stat.goalsScored)}
              </div>
            ))}
          </div>
        </div>

        <div className={styles.score}>
          {match.team1Score ?? 0} : {match.team2Score ?? 0}
        </div>

        <div className={styles.teamBlock}>
          <div className={styles.teamName}>{match.team2?.name || "TBD"}</div>
          <div className={styles.statsList}>
            {team2Stats.map((stat: any) => (
              <div key={stat.id} className={styles.statRow}>
                • {stat.player.playerName} - {getGoalsText(stat.goalsScored)}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.buttonGroup}>
        {isOwner && isTournamentInProgress && (
          <button className={styles.updateBtn} onClick={() => handleOpenUpdateMatch()}>
            Обновить матч
          </button>
        )}

        {isOwner && !isProtocolFilled && (
          <button className={styles.protocolBtn} onClick={() => handleOpenProtocolModal()}>
            Заполнить протокол
          </button>
        )}
      </div>

      <div className={styles.tournamentSection}>
        <h2 className={styles.tournamentTitle}>Турнир</h2>
        {match.round?.tournament ? (
          <div className={styles.cardWrapper}>
            <TournamentCard
              tournament={match.round.tournament}
              formatDate={formatDate}
              isDeletable={false}
            />
          </div>
        ) : (
          <p>Информация о турнире недоступна</p>
        )}
      </div>
    </div>
  );
}