import { Dialog, DialogPanel } from "@headlessui/react";
import { useState } from "react";
import type React from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import styles from "./CreateTournamentModal.module.css";
import exitLogo from "../../../icons/Symbol.png";


interface CreateTournamentModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function CreateTournamentModal({
    isOpen,
    onClose,
}: CreateTournamentModalProps) {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        sport: "FOOTBALL",
        title: "",
        maxParticipants: "8",
        format: "CHAMPIONSHIP",
    });

    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;

        setFormData((prev) => {
            const newState = { ...prev, [name]: value };

            if (name === "format" && value === "Плейофф") {
                newState.maxParticipants = "8";
            }
            if (name === "format" && value === "Чемпионат") {
                newState.maxParticipants = "";
            }

            return newState;
        });
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);

        const payloadPost = {
            title: formData.title,
            type: formData.format,
            sportType: formData.sport,
            maxParticipants: Number(formData.maxParticipants),
        };

        try {
            const key = localStorage.getItem("access_token")
            const response = await axios.post("http://localhost:3000/api/tournaments/create", payloadPost, {
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${key}`
                },
            });

            const createdTournament = response.data;
            const tournamentId = createdTournament.id;

            setFormData({
                sport: "FOOTBALL",
                title: "",
                maxParticipants: "8",
                format: "CHAMPIONSHIP",
            });

            onClose();
            navigate(`/tournaments/${tournamentId}`);

        } catch (error) {
            if (axios.isAxiosError(error)) {
                console.error("Ошибка сервера:", error.response?.data || error.message);
            } else {
                console.error("Неизвестная ошибка:", error);
            }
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
                        <div className={styles.badge}>СОЗДАТЬ ТУРНИР</div>
                        <button
                            type="button"
                            onClick={onClose}
                            className={styles.closeButton}
                            aria-label="Закрыть"
                        >
                            <img src={exitLogo} alt="" />
                        </button>
                    </div>

                    <form className={styles.form} onSubmit={handleSubmit}>

                        <div className={styles.field}>
                            <label htmlFor="sport">ВИД СПОРТА</label>
                            <div className={styles.selectWrapper}>
                                <select
                                    id="sport"
                                    name="sport"
                                    value={formData.sport}
                                    onChange={handleChange}
                                >
                                    <option value="FOOTBALL">Футбол</option>
                                    <option value="BASKETBALL">Баскетбол</option>
                                </select>
                            </div>
                        </div>

                        <div className={styles.row}>

                            <div className={styles.field}>
                                <label htmlFor="title">НАЗВАНИЕ</label>
                                <input
                                    id="title"
                                    name="title"
                                    type="text"
                                    autoComplete="off"
                                    value={formData.title}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className={styles.field}>
                                <label htmlFor="maxParticipants">КОЛ-ВО УЧАСТНИКОВ</label>
                                {formData.format === "CHAMPIONSHIP" ? (
                                    <input
                                        id="maxParticipants"
                                        name="maxParticipants"
                                        type="number"
                                        min="2"
                                        value={formData.maxParticipants}
                                        onChange={handleChange}
                                        required
                                    />
                                ) : (
                                    <div className={styles.selectWrapper}>
                                        <select
                                            id="maxParticipants"
                                            name="maxParticipants"
                                            value={formData.maxParticipants}
                                            onChange={handleChange}
                                        >
                                            <option value="4">4</option>
                                            <option value="8">8</option>
                                            <option value="16">16</option>
                                            <option value="32">32</option>
                                            <option value="64">64</option>
                                        </select>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="format">ФОРМАТ</label>
                            <div className={styles.selectWrapper}>
                                <select
                                    id="format"
                                    name="format"
                                    value={formData.format}
                                    onChange={handleChange}
                                >
                                    <option value="CHAMPIONSHIP">Чемпионат</option>
                                    <option value="SINGLE_ELIMINATION">Плейофф</option>
                                </select>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className={styles.submitButton}
                            disabled={isLoading}
                        >
                            {isLoading ? "Создание..." : "Создать"}
                        </button>

                    </form>
                </DialogPanel>
            </div>
        </Dialog>
    );
}