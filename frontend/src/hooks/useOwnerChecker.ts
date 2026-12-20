import { useState, useEffect } from "react";

export function useOwnerChecker(
    userId: number | undefined, 
    creatorId: number | undefined,
    userRole?: string | null
) {
    const [isOwner, setIsOwner] = useState(false);

    useEffect(() => {
        if (userRole === 'SUPER_ADMIN') {
            setIsOwner(true);
            return;
        }

        if (!userId || !creatorId) {
            setIsOwner(false);
            return;
        }

        setIsOwner(userId === creatorId);
    }, [userId, creatorId, userRole]);

    return { isOwner };
}