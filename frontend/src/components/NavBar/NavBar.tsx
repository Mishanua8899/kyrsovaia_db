import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import styles from './Navbar.module.css';
import tgLogo from '../../icons/icons8-телеграмма-24.png'
import vkLogo from "../../icons/icons8-вконтакте-64.png"
import menuLogo from "../../icons/icons8-меню-30.png"
import exitLogo from '../../icons/icons8-крестик-78.png'
import { Overlay } from './overlay/Overlay';
import { useModal } from '../Modals/ModalContext';
import { useAuth } from '../../context/AuthContext';



export function Navbar() {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isMobile, SetIsMobile] = useState(window.innerWidth < 768)
    const { openModal } = useModal();

    const { isAuthenticated, payload } = useAuth()

    const handleOpenRegistration = () => {
        console.log('Кнопка нажата! Открываем модалку...');
        openModal('registration');
    };



    const closeBtnStyle: React.CSSProperties = {
        width: '40px',
        height: '40px',
        backgroundColor: '#f57c00',
        border: 'none',
        borderRadius: '8px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        color: '#111111',
        transition: 'background-color 0.2s',
    };

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
    };

    const closeMobileMenu = () => {
        setIsMobileMenuOpen(false);
    };

    useEffect(() => {
        let timeoutId: ReturnType<typeof setTimeout>;

        const handleResize = () => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => {
                SetIsMobile(window.innerWidth < 768);
            }, 150);
        };

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            clearTimeout(timeoutId);
        };
    }, [])

    return (
        <>
            <nav className={styles.navbar}>
                {/* Логотип (виден на десктопе) */}
                {!isMobile &&
                    <NavLink to="/" className={`${styles.logo} ${styles.desktopOnly}`} end>
                        <div className={styles.logoIcon}>
                            <div className={styles.logoDot} />
                        </div>
                        <span className={styles.logoText}>ARENA</span>
                    </NavLink>
                }

                {/* Бургер-кнопка (видна только на мобильных) */}
                {isMobile && (
                    <button
                        className={styles.burgerBtn}
                        style={closeBtnStyle}
                        onClick={toggleMobileMenu}
                        aria-label="Открыть меню"
                    >
                        {!isMobileMenuOpen && <img src={menuLogo} alt="Меню" />}
                        {isMobileMenuOpen && <img src={exitLogo} alt="Меню" />}

                    </button>
                )}

                {/* Навигация (десктоп) */}
                {!isMobile && (
                    <>
                        <div className={`${styles.navLinks} ${styles.desktopOnly}`}>
                            <NavLink
                                to="/tournaments"
                                className={({ isActive }) =>
                                    `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
                                }
                            >
                                Все Турниры
                            </NavLink>

                            <NavLink
                                to="/about"
                                className={({ isActive }) =>
                                    `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
                                }
                            >
                                О проекте
                            </NavLink>
                            {isAuthenticated && (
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


                        <div className={`${styles.navActions} ${styles.desktopOnly}`}>
                            {/* ВК */}
                            <a
                                href="https://vk.com/your_page"
                                target="_blank"
                                rel="noopener noreferrer"
                                className={styles.socialBtn}
                            >
                                <span className={styles.socialIcon}>
                                    <img src={vkLogo} alt="" />
                                </span>
                                <span className={styles.socialLabel}>ВК</span>
                            </a>

                            {/* Телеграмм */}
                            <a
                                href="https://t.me/bez_nAdEjdi4_04"
                                target="_blank"
                                rel="noopener noreferrer"
                                className={styles.socialBtn}
                            >
                                <span className={styles.socialIcon}>
                                    <img src={tgLogo} alt="" />
                                </span>
                                <span className={styles.socialLabel}>ТЕЛЕГРАММ</span>
                            </a>

                        </div>

                        {/* Кнопка регистрации (мобильная - видна всегда) */}

                    </>
                )}
                {isAuthenticated && payload ? (
                    <NavLink to="/profile" className={styles.userProfile}>
                        <div className={styles.userAvatar}>
                            {payload.nickname ? payload.nickname.charAt(0).toUpperCase() : "?"}
                        </div>
                        <span className={styles.userNickname}>
                            {payload.nickname}
                        </span>
                    </NavLink>
                ) : (
                    <button
                        className={styles.registerBtn}
                        onClick={handleOpenRegistration}
                    >
                        Регистрация
                    </button>
                )}

            </nav>

            {/* Мобильное меню (overlay) */}

            {isMobileMenuOpen && (
                <Overlay closeMobileMenu={closeMobileMenu} user={payload} />
            )}
        </>
    );
};

export default Navbar;