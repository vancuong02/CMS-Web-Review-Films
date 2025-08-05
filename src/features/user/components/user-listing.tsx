"use client";

import userService from "@/services/user.service";
import { User } from "@/types/user.type";
import { useQueryState } from "nuqs";
import { useCallback, useEffect, useState } from "react";
import { UserTable } from "./user-tables";
import { columns } from "./user-tables/columns";

type UserListingPage = {};

export default function UserListingPage({}: UserListingPage) {
    const [pageSize] = useQueryState("pageSize", {
        defaultValue: "50",
        history: "push"
    });
    const [status] = useQueryState("status", {
        defaultValue: "",
        history: "push"
    });
    const [pageIndex] = useQueryState("pageIndex", {
        defaultValue: "1",
        history: "push"
    });
    const [fullNameFilter] = useQueryState("fullName", {
        history: "push"
    });
    const [phoneFilter] = useQueryState("phone", {
        history: "push"
    });

    const [users, setUsers] = useState<User[]>([]);
    const [totalUsers, setTotalUsers] = useState(0);
    const [isLoading, setIsLoading] = useState(false);

    const fetchUsers = useCallback(async () => {
        setIsLoading(true);
        try {
            const filters = {
                pageSize: Number(pageSize),
                pageIndex: Number(pageIndex),
                fullName: fullNameFilter,
                phone: phoneFilter,
                ...(status && { status: String(status) })
            };
            const data = await userService.getUsers(filters);
            setUsers(data.data);
            setTotalUsers(data.totalRecords);
        } catch (error) {
            setUsers([]);
            setTotalUsers(0);
        } finally {
            setIsLoading(false);
        }
    }, [pageSize, pageIndex, status, fullNameFilter, phoneFilter]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    return (
        <UserTable
            data={users}
            totalItems={totalUsers}
            pageIndex={Number(pageIndex)}
            pageSize={Number(pageSize)}
            isLoading={isLoading}
            columns={columns(Number(pageIndex), Number(pageSize), fetchUsers)}
            onReload={fetchUsers}
        />
    );
}
