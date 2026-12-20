import styles from "./Tournaments.module.css"
import searchLogo from "../../icons/icons8-лупа-50.png"
import { TournamentCard } from "./TournamentCard/TournamentCard";
import { useTournaments } from "../../hooks/useTournaments";
import { useAuth } from "../../context/AuthContext";
export function Tournaments() {
    const {user} = useAuth()
    const { handleFormatChange, handleSearchChange, tournaments, formatDate, visibleCount, handleLoadMore } = useTournaments()
    return (
        <div className={styles.tournamentsContainer}>
            <h1 className={styles.tournamentsTitle}>Турниры</h1>

            <div className={styles.tournamentsControls}>
                <div className={styles.searchContainer}>
                    <input
                        type="text"
                        placeholder="Поиск по названию"
                        onChange={handleSearchChange}
                        className={styles.searchInput}
                    />
                </div>

                <div className={styles.filterContainer}>
                    <select
                        onChange={handleFormatChange}
                        className={styles.filterSelect}
                    >
                        <option value="">Любой формат</option>
                        <option value="SINGLE_ELIMINATION">Single Elimination</option>
                        <option value="CHAMPIONSHIP">Чемпионат</option>
                    </select>
                    <button className={styles.searchButton} aria-label="Поиск">
                        <img src={searchLogo} alt="" />
                    </button>
                </div>
            </div>

            <div className={styles.tournamentsGrid}>
                {tournaments.length === 0 ? (
                    <div className={styles.noTournaments}>Турниры не найдены</div>
                ) : (
                    tournaments.slice(0, visibleCount).map((tournament) => (
                        <TournamentCard key={tournament.id} tournament={tournament} formatDate={formatDate} isDeletable={user?.role === "SUPER_ADMIN"} />
                    ))
                )}
            </div>
            {visibleCount < tournaments.length &&
                <div className={styles.moreBlock}>
                    <button className={styles.moreButton} onClick={handleLoadMore}>ещё</button>
                </div>
            }

        </div >
    )
}