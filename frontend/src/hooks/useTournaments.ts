import { useState, useEffect } from "react";
import { type Tournament } from "../types";
import axios from "axios";

export function useTournaments() {
    const ITEMS_PER_PAGE = 30;
    const [tournaments, setTournaments] = useState<Tournament[]>([]);
    const [titleQuery, setTitleQuery] = useState<string>('');
    const [typeFilter, setTypeFilter] = useState<string>('');
    const [visibleCount, setVisibleCount] = useState<number>(ITEMS_PER_PAGE);
    useEffect(() => {
        const fetchTournaments = async () => {
            try {
                console.log("i try")
                const response = await axios.get('http://localhost:3000/api/tournaments/search', {
                    params: {
                        ...(titleQuery?.trim() && { title: titleQuery?.trim() }),
                        ...(typeFilter && { type: typeFilter }),
                    }
                }
                );
                setTournaments(response.data);
                console.log(response.data)

            } catch (err) {
                const errorMessage = axios.isAxiosError(err)
                    ? err.response?.data?.message || err.message
                    : 'Произошла непредвиденная ошибка';
                console.log(errorMessage)
            }


        };
        fetchTournaments()
    }, [titleQuery, typeFilter])
    
    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setTitleQuery(e.target.value);
    };

    const handleFormatChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setTypeFilter(e.target.value);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('ru-RU');
    };

    const handleLoadMore = () => {
        setVisibleCount((prevCount) => prevCount + ITEMS_PER_PAGE);
    };

    return {
        tournaments,
        titleQuery,
        typeFilter,
        visibleCount,
        handleSearchChange,
        handleFormatChange,
        formatDate,
        handleLoadMore
    }
}