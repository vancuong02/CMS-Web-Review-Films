"use client";

import { useAuthStore } from "@/store/useAuth";
import { checkPermissionByRole } from "@/utils/permissions";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export const usePagePermissionRole = (id: number) => {
    const { pageRoles, isLoading } = useAuthStore();
    const [hasPermission, setHasPermission] = useState(false);
    const router = useRouter();

    useEffect(() => {
        if (pageRoles.length === 0 || isLoading) {
            return;
        }
        const permission = checkPermissionByRole(pageRoles, id);
        setHasPermission(permission);
    }, [pageRoles, router, isLoading, id]);

    return { hasPermission, isLoading };
};
