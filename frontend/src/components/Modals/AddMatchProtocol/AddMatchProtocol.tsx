import { Dialog, DialogPanel } from "@headlessui/react";
import { useState } from "react";
import axios from "axios";
import styles from "../AddPlayer/AddPlayerModal.module.css";
import exitLogo from "../../../icons/Symbol.png";

interface AddMatchProtocolModalProps {
    isOpen: boolean;
    onClose: () => void;
    matchId: number;
    firstTeamName: string;
    secondTeamName: string;
    onSuccess?: () => void;
}

export function AddMatchProtocol({
    isOpen,
    onClose,
    matchId,
    firstTeamName,
    secondTeamName,
    onSuccess,
}: AddMatchProtocolModalProps) {
    const [textFirst, setTextFirst] = useState("");
    const [textSecond, setTextSecond] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!textFirst.trim() && !textSecond.trim()) {
            setError("Введите статистику хотя бы для одной команды");
            return;
        }

        setIsLoading(true);
        try {
            await axios.patch(`http://localhost:3000/api/matches/${matchId}/protocol`, {
                firstText: textFirst,
                secondText: textSecond,
            });

            onSuccess?.();
            onClose();
        } catch (err: any) {
            const message =
                err?.response?.data?.message ||
                "Ошибка при сохранении протокола";
            setError(Array.isArray(message) ? message.join(", ") : message);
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
                        <div className={styles.badge}>ПРОТОКОЛ МАТЧА</div>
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
                            <label htmlFor="firstTeam">
                                Введите Фамилию и инициалы через точку и через
                                пробел кол-во голов для команды {firstTeamName}
                            </label>
                            <textarea
                                value={textFirst}
                                className={styles.textarea}
                                onChange={(e) => {
                                    setTextFirst(e.target.value);
                                    if (error) setError(null);
                                }}
                                name="firstTeam"
                                id="firstTeam"
                                autoComplete="off"
                                placeholder={"Петров А.А. 1\nИванов И.И. 2\n"}
                                disabled={isLoading}
                                rows={3}
                            />
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="secondTeam">
                                и для команды {secondTeamName}
                            </label>
                            <textarea
                                value={textSecond}
                                className={styles.textarea}
                                onChange={(e) => {
                                    setTextSecond(e.target.value);
                                    if (error) setError(null);
                                }}
                                name="secondTeam"
                                id="secondTeam"
                                autoComplete="off"
                                placeholder={"Петров А.А. 1\nИванов И.И. 2\n"}
                                disabled={isLoading}
                                rows={3}
                            />
                        </div>

                        {error && <div className={styles.error}>{error}</div>}

                        <button
                            type="submit"
                            className={styles.submitButton}
                            disabled={
                                isLoading ||
                                (!textFirst.trim() && !textSecond.trim())
                            }
                        >
                            {isLoading ? "Сохранение..." : "Подтвердить"}
                        </button>
                    </form>
                </DialogPanel>
            </div>
        </Dialog>
    );
}