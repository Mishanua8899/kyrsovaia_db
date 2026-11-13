import { useState, useEffect } from "react";

export function useOwnerChecker(
    userId: number | undefined, 
    creatorId: number | undefined
) {
    const [isOwner, setIsOwner] = useState(false);

    useEffect(() => {

        if (!userId || !creatorId) {
            setIsOwner(false);
            return;
        }

        setIsOwner(userId === creatorId);
    }, [userId, creatorId]);

    return { isOwner };
}