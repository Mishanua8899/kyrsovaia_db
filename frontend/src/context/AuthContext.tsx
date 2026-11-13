import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";

import type { JwtPayload, User } from "../types";

interface AuthContextType {
    user: User | null;
    payload: JwtPayload | null;
    isAuthenticated: boolean;
    isLoading: boolean;

    login: (token: string) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
    children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<User | null>(null);
    const [payload, setPayload] = useState<JwtPayload | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // 1. Вспомогательная функция для проверки, истек ли токен
    const isTokenExpired = (token: string): boolean => {
        try {
            const decoded = jwtDecode<JwtPayload>(token);
            if (decoded.exp) {
                return Date.now() >= decoded.exp * 1000;
            }
            return false; 
        } catch (e) {
            return true; 
        }
    };

    const logout = () => {
        localStorage.removeItem("access_token");
        setUser(null);
        setPayload(null);
    };

    const getProfile = async (token: string) => {
        const decodedPayload = jwtDecode<JwtPayload>(token);
        setPayload(decodedPayload);

        const response = await axios.get<User>(
            "http://localhost:3000/api/users",
            {
                params: { id: decodedPayload.userId },
                headers: { Authorization: `Bearer ${token}` },
            }
        );
        setUser(response.data);
    };

    const login = async (token: string) => {
        try {
            if (isTokenExpired(token)) {
                logout();
                throw new Error("Token expired");
            }

            localStorage.setItem("access_token", token);
            await getProfile(token);
        } catch (error) {
            console.error("Ошибка авторизации:", error);
            logout(); 
        }
    };

    useEffect(() => {

        const interceptor = axios.interceptors.response.use(
            (response) => response,
            (error) => {
                if (error.response?.status === 401) {
                    console.warn("Сессия истекла (401). Выполняется автоматический выход...");
                    logout();
                    
                    // Опционально: можно добавить редирект на страницу логина
                    // window.location.href = "/login"; 
                }
                return Promise.reject(error);
            }
        );

        // 3. ПРОВЕРКА ТОКЕНА ПРИ ЗАГРУЗКЕ ПРИЛОЖЕНИЯ
        const token = localStorage.getItem("access_token");

        if (!token) {
            setIsLoading(false);
            return () => axios.interceptors.response.eject(interceptor);
        }

        // Если токен протух, даже не пытаемся делать запрос к /api/users
        if (isTokenExpired(token)) {
            logout();
            setIsLoading(false);
            return () => axios.interceptors.response.eject(interceptor);
        }

        login(token).finally(() => {
            setIsLoading(false);
        });

        // Очистка перехватчика при размонтировании компонента
        return () => {
            axios.interceptors.response.eject(interceptor);
        };
    }, []);

    return (
        <AuthContext.Provider
            value={{
                user,
                payload,
                isAuthenticated: user !== null,
                isLoading,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth должен использоваться внутри AuthProvider");
    }
    return context;
}