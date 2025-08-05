"use client";

import luckySpinService from "@/services/lucky-spin.service";
import { ILuckySpinHistory } from "@/types/lucky-spin.type";
import { useQueryState } from "nuqs";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { SpinsTable } from "./spins-table";
import { columns } from "./spins-table/columns";
import { getDefaultDateFilterValue } from "@/components/ui/table/data-table-date-filter";

interface CustomerSpinsTabProps {
    customerId: number;
    isActive: boolean;
}
interface Filters {
    pageSize: number;
    pageIndex: number;
    userId: number;
    type?: number;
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

export default function CustomerSpinsTab({
    customerId,
    isActive
}: CustomerSpinsTabProps) {
    const [pageSize] = useQueryState("pageSize", {
        defaultValue: "50",
        history: "push"
    });

    const [pageIndex] = useQueryState("pageIndex", {
        defaultValue: "1",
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

    const [spins, setSpins] = useState<ILuckySpinHistory[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [totalSpins, setTotalSpins] = useState(0);

    const tableRef = useRef<any>(null);

    const fetchSpins = useCallback(async () => {
        try {
            setIsLoading(true);

            const filters: Filters = {
                pageSize: Number(pageSize),
                pageIndex: Number(pageIndex),
                userId: customerId,
                type: 2
            };

            if (fromDateFilter) {
                filters.fromDate = formatDateTime(fromDateFilter);
            }

            if (toDateFilter) {
                filters.toDate = formatDateTime(toDateFilter, true);
            }

            const res =
                await luckySpinService.getLuckySpinsHistoryByCustomerId(
                    filters
                );

            if (res?.data) {
                setSpins(res.data);
                setTotalSpins(res.totalRecords);
            } else {
                throw new Error("Invalid response format");
            }
        } catch (error: any) {
            toast.error(error?.message || "Failed to load data");
            setSpins([]);
            setTotalSpins(0);
        } finally {
            setIsLoading(false);
        }
    }, [pageSize, pageIndex, fromDateFilter, toDateFilter, customerId]);

    useEffect(() => {
        if (!isActive) return;
        // Chỉ fetch khi fromDateFilter và toDateFilter đã có trên URL
        const params = new URLSearchParams(window.location.search);
        const urlFromDate = params.get("fromDate");
        const urlToDate = params.get("toDate");
        if (urlFromDate && urlToDate) {
            fetchSpins();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fetchSpins, fromDateFilter, toDateFilter]);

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
            <SpinsTable
                data={spins}
                totalItems={totalSpins}
                pageIndex={Number(pageIndex)}
                pageSize={Number(pageSize)}
                isLoading={isLoading}
                columns={columns(Number(pageIndex), Number(pageSize))}
                onReload={fetchSpins}
            />
        </div>
    );
}
