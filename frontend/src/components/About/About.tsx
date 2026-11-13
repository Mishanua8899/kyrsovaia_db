import styles from './About.module.css'

import { useModal } from '../Modals/ModalContext'
import { useAuth } from '../../context/AuthContext';
import { useGlobalData } from '../../hooks/useGlobalData';
import { useAuthChecker } from '../../hooks/useAuthChecker';

export function About() {
    const { openModal } = useModal();
    const { user } = useAuth();
    const { tournaments, teamsCount, matchesCount } = useGlobalData()
    const { isAuth } = useAuthChecker(user)

    const open = (isAuth: boolean) => {
        isAuth ? openModal("create tournament") : openModal("registration")
    }

    return (
        <section className={styles.about}>
            <h1 className={styles.header}>ARENA — удобная турнирная платформа</h1>

            <div className={styles.description}>
                <div className={styles.ordinaryInfo}>
                    <h2 className={styles.slogan}>Всё для ваших турниров</h2>
                    <p>Создавайте турнирные сетки, проводите любительские турниры, результаты и рейтинги.</p>
                    <button className={styles.createBtn} onClick={() => open(isAuth)}>Создать турнир</button>
                </div>

                <div className={styles.stats}>
                    <div className={styles.tounamentStats}>
                        <div className={styles.statItem}>
                            <span className={styles.statNumber}>{tournaments.length}</span>
                            <span className={styles.statLabel}>Турниров</span>
                        </div>
                    </div>
                    <div className={styles.comandsStats}>
                        <div className={styles.statItem}>
                            <span className={styles.statNumber}>{teamsCount}</span>
                            <span className={styles.statLabel}>Команд-участников</span>
                        </div>
                    </div>
                    <div className={styles.matchesStats}>
                        <div className={styles.statItem}>
                            <span className={styles.statNumber}>{matchesCount}</span>
                            <span className={styles.statLabel}>Матчей</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}