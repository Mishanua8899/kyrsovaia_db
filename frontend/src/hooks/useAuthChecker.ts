import { useState, useEffect } from "react"
export function useAuthChecker(user: any) {
    const [isAuth, setIsAuth] = useState(false)

    useEffect(() => {
        if (!user) {
            setIsAuth(false)
        }
        else {
            setIsAuth(true)
        }
    }, [user])

    return {
        isAuth
    }
}