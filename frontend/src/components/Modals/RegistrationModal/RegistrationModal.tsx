
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import styles from "./RegistrationModal.module.css";
import exitLogo from "../../../icons/Symbol.png";
import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";

interface RegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface AuthResponse {
  access_token: string;
}

export function RegistrationModal({
  isOpen,
  onClose,
}: RegistrationModalProps) {
  const navigate = useNavigate();
  const {login} = useAuth()
  const [isAuth, setIsAuth] = useState<boolean>(false);

  const [nickname, setNickname] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);



  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setIsLoading(true);

    try {
      let response;

      if (isAuth) {
        // ВХОД
        response = await axios.post<AuthResponse>(
          "http://localhost:3000/api/auth/login",
          {
            email,
            password,
          }
        );
        login(response.data.access_token)
        navigate("/profile");
      } else {
        // РЕГИСТРАЦИЯ
        response = await axios.post<AuthResponse>(
          "http://localhost:3000/api/users/create",
          {
            nickname,
            email,
            password,
          }
        );
        login(response.data.access_token);
        navigate("/profile");
      }

      //const { access_token } = response.data;

      //localStorage.setItem("access_token", access_token);

      setNickname("");
      setEmail("");
      setPassword("");

      onClose();

      console.log("Авторизация успешна");
    } catch (error: any) {
      console.error(error);

      if (error.response?.data?.message) {
        const message = error.response.data.message;

        // NestJS ValidationPipe может вернуть массив сообщений
        if (Array.isArray(message)) {
          setError(message.join("\n"));
        } else {
          setError(message);
        }
      } else {
        setError("Произошла ошибка. Попробуйте ещё раз.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const switchAuthMode = () => {
    setIsAuth(!isAuth);

    setError("");
    setNickname("");
    setEmail("");
    setPassword("");
  };

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      className={styles.dialog}
    >
      <div className={styles.backdrop} aria-hidden="true" />

      <div className={styles.modalContainer}>
        <DialogPanel className={styles.modal}>

          <div className={styles.header}>
            <div className={styles.badge}>
              {isAuth ? "Вход" : "Регистрация"}
            </div>

            <button
              type="button"
              onClick={onClose}
              className={styles.closeButton}
              aria-label="Закрыть"
            >
              <img src={exitLogo} alt="" />
            </button>
          </div>

          <DialogTitle className={styles.title}>
            {isAuth ? "Войти" : "Создать аккаунт"}
          </DialogTitle>

          <p className={styles.description}>
            {isAuth
              ? "Заполните данные по которым регистрировались"
              : "Заполните базовые данные для доступа к платформе"}
          </p>

          <form
            className={styles.form}
            onSubmit={handleSubmit}
          >

            {!isAuth && (
              <div className={styles.field}>
                <label htmlFor="nickname">
                  ВАШ НИКНЕЙМ
                </label>

                <input
                  id="nickname"
                  name="nickname"
                  type="text"
                  autoComplete="nickname"
                  value={nickname}
                  onChange={(event) =>
                    setNickname(event.target.value)
                  }
                />
              </div>
            )}

            <div className={styles.field}>
              <label htmlFor="email">
                ЭЛЕКТРОННАЯ ПОЧТА
              </label>

              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="password">
                ПАРОЛЬ
              </label>

              <div className={styles.passwordWrapper}>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete={
                    isAuth ? "current-password" : "new-password"
                  }
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                />
              </div>
            </div>

            {error && (
              <div className={styles.error}>
                {error}
              </div>
            )}

            <button
              type="submit"
              className={styles.submitButton}
              disabled={isLoading}
            >
              {isLoading
                ? "Загрузка..."
                : isAuth
                  ? "Войти"
                  : "Зарегистрироваться"}
            </button>
          </form>

          <div className={styles.footer}>
            <span>
              {isAuth
                ? "Ещё не зарегистрированы?"
                : "Уже зарегистрированы?"}
            </span>

            <button
              type="button"
              className={styles.loginButton}
              onClick={switchAuthMode}
            >
              {isAuth
                ? "Зарегистрироваться"
                : "Войти в профиль"}
            </button>
          </div>

        </DialogPanel>
      </div>
    </Dialog>
  );
}

