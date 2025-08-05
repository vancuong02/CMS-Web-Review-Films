"use client";

import { useQueryState } from "nuqs";
import { useCallback, useEffect, useState, useRef } from "react";
import { toast } from "sonner";
import { getDefaultDateFilterValue } from "@/components/ui/table/data-table-date-filter";
import { ILoyalty } from "@/types/loyalty.type";
import customerService from "@/services/customer.service";
import { LoyaltyTable } from "./loyalty-table";
import { columns } from "./loyalty-table/columns";

interface CustomerLoyaltyTabProps {
    customerId: number;
    isActive: boolean;
}

interface Filters {
    pageSize: number;
    pageIndex: number;
    userId: number;
    reason?: string;
    status?: number;
    packageCode?: string;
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

export default function CustomerLoyaltyTab({
    customerId,
    isActive
}: CustomerLoyaltyTabProps) {
    const [pageSize] = useQueryState("pageSize", {
        defaultValue: "50",
        history: "push"
    });

    const [pageIndex] = useQueryState("pageIndex", {
        defaultValue: "1",
        history: "push"
    });

    const [filterReason] = useQueryState("reason", {
        defaultValue: "",
        history: "push"
    });

    const [filterStatus] = useQueryState("status", {
        defaultValue: "",
        history: "push"
    });

    const [filterPackageCode] = useQueryState("packageCode", {
        defaultValue: "",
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

    const [loyalty, setLoyalty] = useState<ILoyalty[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [totalLoyalty, setTotalLoyalty] = useState(0);

    const tableRef = useRef<any>(null);

    const fetchDataLoyalty = useCallback(async () => {
        try {
            setIsLoading(true);

            const filters: Filters = {
                pageSize: Number(pageSize),
                pageIndex: Number(pageIndex),
                userId: customerId
            };

            if (filterReason) {
                filters.reason = String(filterReason);
            }

            if (filterPackageCode) {
                filters.packageCode = String(filterPackageCode);
            }

            if (filterStatus) {
                filters.status = Number(filterStatus);
            }

            if (fromDateFilter) {
                filters.fromDate = formatDateTime(fromDateFilter);
            }

            if (toDateFilter) {
                filters.toDate = formatDateTime(toDateFilter, true);
            }

            const res =
                await customerService.historyLoyaltyByCustomerId(filters);

            if (res?.data) {
                setLoyalty(res.data);
                setTotalLoyalty(res.totalRecords);
            } else {
                throw new Error("Invalid response format");
            }
        } catch (error: any) {
            toast.error(error?.message || "Failed to load data");
            setLoyalty([]);
            setTotalLoyalty(0);
        } finally {
            setIsLoading(false);
        }
    }, [
        pageSize,
        pageIndex,
        filterReason,
        filterStatus,
        filterPackageCode,
        fromDateFilter,
        toDateFilter,
        customerId
    ]);

    useEffect(() => {
        if (!isActive) return;
        // Chỉ fetch khi fromDateFilter và toDateFilter đã có trên URL
        const params = new URLSearchParams(window.location.search);
        const urlFromDate = params.get("fromDate");
        const urlToDate = params.get("toDate");
        if (urlFromDate && urlToDate) {
            fetchDataLoyalty();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fetchDataLoyalty, fromDateFilter, toDateFilter]);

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
            <LoyaltyTable
                data={loyalty}
                totalItems={totalLoyalty}
                pageIndex={Number(pageIndex)}
                pageSize={Number(pageSize)}
                isLoading={isLoading}
                columns={columns(Number(pageIndex), Number(pageSize))}
                onReload={fetchDataLoyalty}
            />
        </div>
    );
}
