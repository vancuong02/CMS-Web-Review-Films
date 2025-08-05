"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { toast } from "sonner";
import { useQueryState } from "nuqs";
import { columns } from "./favorites-table/columns";
import { FavoritesTable } from "./favorites-table";
import customerService from "@/services/customer.service";
import { IFavoriteRes } from "@/types/favorite.service";
import { getDefaultDateFilterValue } from "@/components/ui/table/data-table-date-filter";

interface CustomerFavoritesTabProps {
    customerId: number;
    isActive: boolean;
}

interface Filters {
    pageSize: number;
    pageIndex: number;
    userId: number;
    videoName?: string;
    fromDate?: string;
    toDate?: string;
}

function formatDateTime(date: number | string, forceEndOfDay = false) {
    const d = new Date(Number(date));
    if (forceEndOfDay) {
        d.setHours(23, 59, 59, 0);
    }
    const pad = (n: number) => n.toString().padStart(2, "0");
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export default function CustomerFavoritesTab({
    customerId,
    isActive
}: CustomerFavoritesTabProps) {
    const [pageSize] = useQueryState("pageSize", {
        defaultValue: "50",
        history: "push"
    });

    const [pageIndex] = useQueryState("pageIndex", {
        defaultValue: "1",
        history: "push"
    });

    const [videoNameFilter] = useQueryState("videoName", {
        history: "push"
    });

    const defaultFromDate = String(getDefaultDateFilterValue("fromDate"));
    const defaultToDate = String(getDefaultDateFilterValue("toDate"));

    const [fromDateFilter] = useQueryState("fromDate", {
        defaultValue: defaultFromDate,
        history: "push"
    });
    const [toDateFilter] = useQueryState("toDate", {
        defaultValue: defaultToDate,
        history: "push"
    });

    const [favorites, setFavorites] = useState<IFavoriteRes[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [totalFavorites, setTotalFavorites] = useState(0);

    const tableRef = useRef<any>(null);

    const fetchFavorites = useCallback(async () => {
        try {
            setIsLoading(true);

            const filters: Filters = {
                pageSize: Number(pageSize),
                pageIndex: Number(pageIndex),
                userId: customerId
            };

            if (videoNameFilter) {
                filters.videoName = String(videoNameFilter);
            }

            if (fromDateFilter) {
                filters.fromDate = formatDateTime(fromDateFilter);
            }

            if (toDateFilter) {
                filters.toDate = formatDateTime(toDateFilter, true);
            }

            const res = await customerService.getFavoritesByUser(filters);

            if (res?.data) {
                setFavorites(res.data);
                setTotalFavorites(res.totalRecords);
            } else {
                throw new Error("Invalid response format");
            }
        } catch (error: any) {
            toast.error(error?.message || "Failed to load data");
            setFavorites([]);
            setTotalFavorites(0);
        } finally {
            setIsLoading(false);
        }
    }, [
        pageSize,
        pageIndex,
        fromDateFilter,
        toDateFilter,
        customerId,
        videoNameFilter
    ]);

    useEffect(() => {
        if (!isActive) return;
        // Chỉ fetch khi fromDateFilter và toDateFilter đã có trên URL
        const params = new URLSearchParams(window.location.search);
        const urlFromDate = params.get("fromDate");
        const urlToDate = params.get("toDate");
        if (urlFromDate && urlToDate) {
            fetchFavorites();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fetchFavorites, fromDateFilter, toDateFilter]);

    useEffect(() => {
        if (!isActive) return;
        // Chủ động set filter value cho table khi vào trang
        if (tableRef.current) {
            const table = tableRef.current;
            if (!table.getColumn("fromDate")?.getFilterValue()) {
                table
                    .getColumn("fromDate")
                    ?.setFilterValue(getDefaultDateFilterValue("fromDate"));
            }
            if (!table.getColumn("toDate")?.getFilterValue()) {
                table
                    .getColumn("toDate")
                    ?.setFilterValue(getDefaultDateFilterValue("toDate"));
            }
        }
    }, [isActive]);

    return (
        <div className='relative flex min-h-[calc(100vh-240px)] flex-1 overflow-auto'>
            <FavoritesTable
                data={favorites}
                totalItems={totalFavorites}
                pageIndex={Number(pageIndex)}
                pageSize={Number(pageSize)}
                isLoading={isLoading}
                columns={columns(Number(pageIndex), Number(pageSize))}
                onReload={fetchFavorites}
            />
        </div>
    );
}
