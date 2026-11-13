import { NavLink } from 'react-router-dom';
import styles from '../NavBar.module.css'
import vkLogo from "../../../icons/icons8-вконтакте-64.png"
import tgLogo from '../../../icons/icons8-телеграмма-24.png'
import type { JwtPayload } from '../../../types';


type props = {
    user: JwtPayload | null;
    closeMobileMenu: () => void;
}

export function Overlay(props: props) {
    return (
        <div className={styles.mobileMenuOverlay} onClick={props.closeMobileMenu}>
            <div className={styles.mobileMenu} onClick={(e) => e.stopPropagation()}>
                
                {/* Контент мобильного меню */}
                <div className={styles.mobileMenuContent}>
                    <NavLink
                        to="/"
                        className={styles.mobileLogo}
                        onClick={props.closeMobileMenu}
                        end
                    >
                        <div className={styles.logoIcon}>
                            <div className={styles.logoDot} />
                        </div>
                        <span className={styles.logoText}>ARENA</span>
                    </NavLink>

                    <div className={styles.mobileNavLinks}>
                        <NavLink
                            to="/tournaments"
                            className={({ isActive }) =>
                                `${styles.mobileNavLink} ${isActive ? styles.mobileNavLinkActive : ''}`
                            }
                            onClick={props.closeMobileMenu}
                        >
                            Все Турниры
                        </NavLink>

                        <NavLink
                            to="/about"
                            className={({ isActive }) =>
                                `${styles.mobileNavLink} ${isActive ? styles.mobileNavLinkActive : ''}`
                            }
                            onClick={props.closeMobileMenu}
                        >
                            О проекте
                        </NavLink>
                        {props.user && (
                            <>
                                <NavLink
                                    to="/profile"
                                    className={({ isActive }) =>
                                        `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
                                    }
                                >
                                    Профиль
                                </NavLink>

                            
                            </>
                        )}
                    </div>

                    {/* Соцсети в мобильном меню */}
                    <div className={styles.mobileSocials}>
                        <a
                            href="https://vk.com/your_page"
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.mobileSocialBtn}
                        >
                            <img src={vkLogo} alt="" />
                            <span>ВКонтакте</span>
                        </a>

                        <a
                            href="https://t.me/your_channel"
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.mobileSocialBtn}
                        >
                            <img src={tgLogo} alt="" />
                            <span>Telegram</span>
                        </a>
                    </div>
                </div>
            </div>
        </div>
    )
}