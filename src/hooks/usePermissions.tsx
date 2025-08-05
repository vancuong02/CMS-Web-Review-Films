"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { checkPagePermission } from "@/utils/permissions";
import { useAuthStore } from "@/store/useAuth";
import { TPermission } from "@/config/permissions";

export const usePagePermission = (pageData: TPermission) => {
    const { pageRoles, isLoading } = useAuthStore();
    const [hasPermission, setHasPermission] = useState(false);
    const router = useRouter();

    useEffect(() => {
        if (pageRoles.length === 0 || isLoading) {
            return;
        }
        const permission = checkPagePermission(pageData, pageRoles);
        setHasPermission(permission);
    }, [pageData, pageRoles, router, isLoading]);

    return { hasPermission, isLoading };
};
