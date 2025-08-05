"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { toast } from "sonner";
import { useQueryState } from "nuqs";
import { columns } from "./codes-table/columns";
import { CodesTable } from "./codes-table";
import { ICode } from "@/types/codes.type";
import luckyDrawService from "@/services/lucky-draw.service";
import { getDefaultDateFilterValue } from "@/components/ui/table/data-table-date-filter";

interface CustomerCodesTabProps {
    customerId: number;
    isActive: boolean;
}
interface Filters {
    pageSize: number;
    pageIndex: number;
    userId: number;
    code?: string;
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

export default function CustomerCodesTab({
    customerId,
    isActive
}: CustomerCodesTabProps) {
    const [pageSize] = useQueryState("pageSize", {
        defaultValue: "50",
        history: "push"
    });

    const [pageIndex] = useQueryState("pageIndex", {
        defaultValue: "1",
        history: "push"
    });

    const [codeFilter] = useQueryState("code", {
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

    const [codes, setCodes] = useState<ICode[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [totalCodes, setTotalCodes] = useState(0);

    const tableRef = useRef<any>(null);

    const fetchCodes = useCallback(async () => {
        try {
            setIsLoading(true);

            const filters: Filters = {
                pageSize: Number(pageSize),
                pageIndex: Number(pageIndex),
                userId: customerId
            };

            if (codeFilter) {
                filters.code = String(codeFilter);
            }

            if (fromDateFilter) {
                filters.fromDate = formatDateTime(fromDateFilter);
            }

            if (toDateFilter) {
                filters.toDate = formatDateTime(toDateFilter, true);
            }

            const res = await luckyDrawService.getLuckyDrawsCode(filters);

            if (res?.data) {
                setCodes(res.data);
                setTotalCodes(res.totalRecords);
            } else {
                throw new Error("Invalid response format");
            }
        } catch (error: any) {
            toast.error(error?.message || "Failed to load data");
            setCodes([]);
            setTotalCodes(0);
        } finally {
            setIsLoading(false);
        }
    }, [
        pageSize,
        pageIndex,
        codeFilter,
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
            fetchCodes();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fetchCodes, fromDateFilter, toDateFilter]);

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
            <CodesTable
                data={codes}
                totalItems={totalCodes}
                pageIndex={Number(pageIndex)}
                pageSize={Number(pageSize)}
                isLoading={isLoading}
                columns={columns(Number(pageIndex), Number(pageSize))}
                onReload={fetchCodes}
            />
        </div>
    );
}
