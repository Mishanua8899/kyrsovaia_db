import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import styles from "../RegistrationModal/RegistrationModal.module.css";
import exitLogo from "../../../icons/Symbol.png";
import { useMatchModal } from "../../../hooks/useMatchModal";

interface FillMatchModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void; // Колбэк для обновления данных в родительском компоненте (например, в Table)
    matchId: number;        // ID матча, который мы редактируем
    firstTeamName: string;
    secondTeamName: string;
}

export function FillMatchModal({
    isOpen,
    onClose,
    onSuccess,
    matchId,
    firstTeamName,
    secondTeamName
}: FillMatchModalProps) {

    const { score1, score2, error, isLoading, handleClose, handleSubmit, setScore1, setScore2 } = useMatchModal(onClose, matchId, onSuccess)
    return (
        <Dialog
            open={isOpen}
            onClose={handleClose}
            className={styles.dialog}
        >
            <div className={styles.backdrop} aria-hidden="true" />

            <div className={styles.modalContainer}>
                <DialogPanel className={styles.modal}>
                    <div className={styles.header}>
                        <div className={styles.badge}>
                            РЕЗУЛЬТАТ МАТЧА
                        </div>

                        <button
                            type="button"
                            onClick={handleClose}
                            className={styles.closeButton}
                            aria-label="Закрыть"
                        >
                            <img src={exitLogo} alt="Закрыть" />
                        </button>
                    </div>

                    <DialogTitle className={styles.title}>
                        Введите счет матча
                    </DialogTitle>

                    <form className={styles.form} onSubmit={handleSubmit}>
                        <div className={styles.field}>
                            <label htmlFor="score1">
                                {firstTeamName}
                            </label>
                            <input
                                id="score1"
                                name="score1"
                                type="number"
                                min="0"
                                value={score1}
                                onChange={(e) => setScore1(e.target.value)}
                                placeholder="0"
                                required
                                disabled={isLoading}
                            />
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="score2">
                                {secondTeamName}
                            </label>
                            <input
                                id="score2"
                                name="score2"
                                type="number"
                                min="0"
                                value={score2}
                                onChange={(e) => setScore2(e.target.value)}
                                placeholder="0"
                                required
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
                            disabled={isLoading}
                            onClick={handleSubmit}
                        >
                            {isLoading ? "Сохранение..." : "Сохранить результат"}
                        </button>
                    </form>
                </DialogPanel>
            </div>
        </Dialog>
    );
}