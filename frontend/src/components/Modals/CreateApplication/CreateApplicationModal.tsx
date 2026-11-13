import { Dialog, DialogPanel } from "@headlessui/react";

import styles from "./CreateApplicationModal.module.css";
import exitLogo from "../../../icons/Symbol.png";

interface CreateTournamentModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function CreateApplicationModal({
    isOpen,
    onClose,
}: CreateTournamentModalProps) {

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

                    {/* Верхняя часть */}
                    <div className={styles.header}>
                        <div className={styles.badge}>
                            ЗАПОЛНИТЬ ЗАЯВКУ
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

                    <form className={styles.form}>

                        {/* Вид спорта */}
                        <div className={styles.field}>
                            <label htmlFor="application">
                                Вводите в каждую строку Фамилию иинициалы через точку
                            </label>

                            <textarea name="application" id="application">
                            </textarea>
                        </div>

                        <button
                            type="submit"
                            className={styles.submitButton}
                        >
                            Заполнить
                        </button>
                    </form>


                </DialogPanel>
            </div>
        </Dialog>
    )
}