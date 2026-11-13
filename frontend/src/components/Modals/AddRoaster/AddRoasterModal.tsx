import { Dialog, DialogPanel } from "@headlessui/react";
import { useState } from "react";
import axios from "axios";
import styles from "../AddPlayer/AddPlayerModal.module.css"; 
import exitLogo from "../../../icons/Symbol.png";

interface AddRoasterModalProps {
    isOpen: boolean;
    onClose: () => void;
    teamId: number;
    onSuccess?: () => void;
}

export function AddRoasterModal({
    isOpen,
    onClose,
    teamId,
    onSuccess,
}: AddRoasterModalProps) {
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

        setIsLoading(true);
        try {
            await axios.post("http://localhost:3000/api/roster/fill", {
                teamId: teamId,
                text: text,
            });

            setText("");
            onSuccess?.();
            onClose();
        } catch (err: any) {
            console.error("Ошибка при сохранении ростера:", err);
            setError(err.response?.data?.message || "Не удалось сохранить ростер. Проверьте формат данных.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onClose={onClose} className={styles.dialog}>
            <div className={styles.backdrop} aria-hidden="true" />

            <div className={styles.modalContainer}>
                <DialogPanel className={styles.modal}>
                    <div className={styles.header}>
                        <div className={styles.badge}>
                            ДОБАВИТЬ ЗАЯВКУ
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
                            <label htmlFor="name">
                                Введите Фамилии и инициалы через точку (мин. 4, макс. 16)
                            </label>

                            <textarea
                                value={text}
                                className={styles.textarea}
                                onChange={(e) => {
                                    setText(e.target.value);
                                    if (error) setError(null);
                                }}
                                name="name"
                                id="name"
                                autoComplete="off"
                                placeholder={"Петров А.А.\nИванов И.И.\nСидоров С.С.\nКузнецов К.К."}
                                disabled={isLoading}
                                rows={6}
                            />


                            {error && (
                                <div className={styles.error}>
                                    {error}
                                </div>
                            )}

                        </div>

                        <button
                            type="submit"
                            className={styles.submitButton}
                            disabled={isLoading || !text.trim()}
                        >
                            {isLoading ? "Сохранение..." : "Подтвердить"}
                        </button>
                    </form>
                </DialogPanel>
            </div>
        </Dialog>
    );
}