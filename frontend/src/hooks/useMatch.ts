import axios from "axios";
import { useState, useEffect } from "react";
import { type MatchData } from "../types";

export function useMatch(id: string | undefined) {
    const [match, setMatch] = useState<MatchData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchMatch = async () => {
            try {
                const response = await axios.get(`http://localhost:3000/api/matches/getById/${id}`);

                setMatch(response.data);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };

        if (id) fetchMatch();
    }, [id]);

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("ru-RU");
    };

    return {
        match, 
        isLoading, 
        error, 
        formatDate
    }
}