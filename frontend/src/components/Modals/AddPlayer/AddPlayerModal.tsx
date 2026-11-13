import { Dialog, DialogPanel } from "@headlessui/react";
import { useState } from "react";
import axios from "axios";
import styles from "./AddPlayerModal.module.css";
import exitLogo from "../../../icons/Symbol.png";

// 1. Исправлено название интерфейса
interface AddPlayerModalProps {
    isOpen: boolean;
    onClose: () => void;
    teamId: number;
    onSuccess?: () => void;
}

export function AddPlayerModal({
    isOpen,
    onClose,
    teamId,
    onSuccess
}: AddPlayerModalProps) {
    const [text, setText] = useState<string>("");
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!text.trim()) {
            setError("Поле не может быть пустым");
            return;
        }

        const namePattern = /^[А-ЯЁ][а-яё]+\s+[А-ЯЁ]\.[А-ЯЁ]\.?$/;
        if (!namePattern.test(text.trim())) {
            setError("Введите в формате: Фамилия И.И. (например, Петров А.А.)");
            return;
        }

        setIsLoading(true);
        try {
            await axios.post("http://localhost:3000/api/roster/add", {
                teamId: teamId,
                playerName: text.trim(),
            });

            setText("");
            onSuccess?.();
            onClose();
        } catch (err: any) {
            console.error("Ошибка при добавлении игрока:", err);
            setError(err.response?.data?.message || "Не удалось добавить игрока");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog
            open={isOpen}
            onClose={onClose}
            className={styles.dialog}
        >
            <div
                className={styles.backdrop}
                aria-hidden="true"
            />

            <div className={styles.modalContainer}>
                <DialogPanel className={styles.modal}>
                    <div className={styles.header}>
                        <div className={styles.badge}>
                            ДОБАВИТЬ ИГРОКА
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            className={styles.closeButton}
                            aria-label="Закрыть"
                            disabled={isLoading}
                        >
                            <img src={exitLogo} alt="Закрыть" />
                        </button>
                    </div>

                    <form className={styles.form} onSubmit={handleSubmit}>
                        <div className={styles.field}>
                            <label htmlFor="playerName">
                                Введите Фамилию и инициалы через точку
                            </label>

                            <input
                                type="text"
                                name="playerName"
                                id="playerName"
                                autoComplete="off"
                                value={text}
                                onChange={(e) => {
                                    setText(e.target.value);
                                    if (error) setError(null);
                                }}
                                placeholder="Петров А.А."
                                disabled={isLoading}
                            />
                        </div>

                        {error && (
                            <div className={styles.error}>
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className={styles.submitButton}
                            disabled={isLoading || !text.trim()}
                        >
                            {isLoading ? "Добавление..." : "Подтвердить"}
                        </button>
                    </form>
                </DialogPanel>
            </div>
        </Dialog>
    );
}