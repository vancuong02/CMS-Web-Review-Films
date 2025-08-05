"use client";

import { arrayToTree } from "@/lib/utils";
import userService from "@/services/user.service";
import { useAuthStore } from "@/store/useAuth";
import { useLayoutStore } from "@/store/useLayout";
import Cookies from "js-cookie";
import { useEffect } from "react";

export default function AuthProvider({
    children
}: {
    children: React.ReactNode;
}) {
    const {
        setUser,
        setIsLoading,
        setIsAuthenticated,
        isAuthenticated,
        setPageRoles
    } = useAuthStore();
    const { setSidebarList } = useLayoutStore();

    useEffect(() => {
        const token = Cookies.get("token");
        if (!token) {
            return;
        }

        const fetchUser = async () => {
            try {
                setIsLoading(true);
                const response = await userService.getMe();
                setUser(response.user);
                setIsAuthenticated(true);
                setSidebarList(arrayToTree(response.pageRoles));
                setPageRoles(response.pageRoles);
            } catch (error) {
                console.log(error);
            } finally {
                setIsLoading(false);
            }
        };

        if (isAuthenticated) {
            fetchUser();
        }
    }, [isAuthenticated]);
    return <>{children}</>;
}
