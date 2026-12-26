import { useAuth } from "../../context/AuthContext";
import styles from "./Profile.module.css";
import footLogo from "../../icons/icons8-футбольный-мяч-50 1.png"
import basketLogo from "../../icons/free-icon-basketball-ball-variant-33838.png"
import { useProfileData } from "../../hooks/useProfileData";
import { useModal } from "../Modals/ModalContext";
import { NavLink, useNavigate } from "react-router-dom";

export function Profile() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const { openModal } = useModal()
    const { tournaments, teamsCount, matchesCount } = useProfileData(user)
    const handleLogout = () => {
        logout();
        navigate("/");
    };
    return (
        <main className={styles.profile}>
            <h1 className={styles.title}>Профиль</h1>

            <section className={styles.userCard}>
                <div className={styles.avatar}>
                    {user?.nickname?.at(0)?.toUpperCase()}
                </div>
                <div className={styles.userInfo}>
                    <h2>{user?.nickname}</h2>
                    <span>
                        На платформе с{" "}
                        {new Date(user?.createdAt).toLocaleDateString("ru-RU")}
                    </span>
                </div>

                <button
                    type="button"
                    className={styles.logoutButton}
                    onClick={handleLogout}
                >
                    Выйти
                </button>
            </section>

            <section className={styles.stats}>
                <div className={styles.statCard}>
                    <span className={styles.statNumber}>
                        {tournaments.length}
                    </span>
                    <span className={styles.statTitle}>Турниров</span>
                </div>
                <div className={styles.statCard}>
                    <span className={styles.statNumber}>
                        {teamsCount}
                    </span>
                    <span className={styles.statTitle}>Команд-участников</span>
                </div>
                <div className={styles.statCard}>
                    <span className={styles.statNumber}>
                        {matchesCount}
                    </span>
                    <span className={styles.statTitle}>Матчей</span>
                </div>
            </section>

            <section className={styles.tournaments}>
                <div className={styles.tournamentsHeader}>
                    <div className={styles.tournamentsTitle}>
                        <span>Ваши турниры</span>
                        <span className={styles.count}>
                            {tournaments.length}
                        </span>
                    </div>
                    <button className={styles.createButton} onClick={() => openModal("create tournament")}>
                        Создать
                    </button>
                </div>
                <div className={styles.tournamentsList}>
                    {tournaments.length === 0 ? (
                        <div className={styles.empty}>
                            У вас пока нет турниров
                        </div>
                    ) : (
                        tournaments.map((tournament) => (
                            <NavLink to={`/tournaments/${tournament.id}`}
                                className={styles.tournamentLink}>
                                <div
                                    className={styles.tournament}
                                    key={tournament.id}
                                >
                                    <div style={{ display: "flex" }}>
                                        <div className={styles.tournamentIcon}>
                                            {tournament.sportType === "FOOTBALL" &&
                                                <img src={footLogo} alt="" width={25} height={25} />
                                            }

                                            {tournament.sportType === "BASKETBALL" &&
                                                <img src={basketLogo} alt="" width={25} height={25} />
                                            }
                                        </div>
                                        <div className={styles.tournamentInfo}>
                                            <span className={styles.tournamentName}>
                                                {tournament.title}
                                            </span>
                                            <span className={styles.tournamentType}>
                                                {tournament.type === "CHAMPIONSHIP" && "Чемпионат"}
                                                {tournament.type === "SINGLE_ELIMINATION" && "Плейофф"}
                                            </span>
                                        </div>
                                    </div>

                                    <span className={styles.status}>
                                        {tournament.status === "REGISTRATION" && "Регистрация"}
                                        {tournament.status === "IN_PROGRESS" && "Идет"}
                                        {tournament.status === "FINISHED" && "Завершен"}
                                    </span>
                                </div>
                            </NavLink>

                        ))
                    )}
                </div>
            </section>
        </main>
    );
}