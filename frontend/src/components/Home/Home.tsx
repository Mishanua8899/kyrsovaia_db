import styles from './Home.module.css';
import { useGlobalData } from '../../hooks/useGlobalData';
import { useModal } from '../Modals/ModalContext';
import { useAuthChecker } from '../../hooks/useAuthChecker';
import { useAuth } from '../../context/AuthContext';
export function Home() {
    const { openModal } = useModal();
    const { user } = useAuth()
    const { tournaments, teamsCount } = useGlobalData()
    const { isAuth } = useAuthChecker(user)

    const open = (isAuth: boolean) => {
        isAuth ? openModal("create tournament") : openModal("registration")
    }

    return (
        <>
            <section className={styles.home}>

                <h1 className={styles.title}>
                    Организуйте турнир<br />
                    Быстро!
                </h1>

                <p className={styles.subtitle}>
                    Сетки, таблицы - наша задача. Организация турниров<br />
                    в пару кликов
                </p>

                <button className={styles.ctaBtn} onClick={() => open(isAuth)}>Создать турнир</button>

                <div className={styles.stats}>
                    <div className={styles.statItem}>
                        <span className={styles.statNumber}>{tournaments.length}</span>
                        <span className={styles.statLabel}>Турниров</span>
                    </div>
                    <div className={styles.statItem}>
                        <span className={styles.statNumber}>{teamsCount}</span>
                        <span className={styles.statLabel}>Команд-участников</span>
                    </div>
                </div>
            </section>
        </>
    )
} 