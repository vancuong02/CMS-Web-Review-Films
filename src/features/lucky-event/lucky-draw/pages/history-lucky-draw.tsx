"use client";

import { useQueryState } from "nuqs";
import { useCallback, useEffect, useState, useRef } from "react";
import { toast } from "sonner";
import { columns } from "../components/lucky-draw-history-tables/columns";
import { TabsContent } from "@/components/ui/tabs";
import luckyDrawService from "@/services/lucky-draw.service";
import { ILuckyDrawHistory } from "@/types/lucky-draw.type";
import { getDefaultDateFilterValue } from "@/components/ui/table/data-table-date-filter";
import { LuckyDrawHistoryTable } from "../components/lucky-draw-history-tables";

interface Filters {
    pageSize: number;
    pageIndex: number;
    code?: string;
    phoneNumber?: string;
    rewardStatus?: number;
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

export default function HistoryLuckySpin() {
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

    const [phoneNumberFilter] = useQueryState("phoneNumber", {
        defaultValue: "",
        history: "push"
    });

    const [statusFilter] = useQueryState("rewardStatus", {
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

    const [historyData, setHistoryData] = useState<ILuckyDrawHistory[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [totalHistory, setTotalHistory] = useState(0);

    const tableRef = useRef<any>(null);

    const fetchDataHistory = useCallback(async () => {
        try {
            setIsLoading(true);

            const filters: Filters = {
                pageSize: Number(pageSize),
                pageIndex: Number(pageIndex)
            };

            if (codeFilter) {
                filters.code = String(codeFilter);
            }

            if (phoneNumberFilter) {
                filters.phoneNumber = String(phoneNumberFilter);
            }

            if (statusFilter) {
                filters.rewardStatus = Number(statusFilter);
            }

            if (fromDateFilter) {
                filters.fromDate = formatDateTime(fromDateFilter);
            }

            if (toDateFilter) {
                filters.toDate = formatDateTime(toDateFilter, true);
            }

            const res = await luckyDrawService.getLuckyDrawHistory(filters);

            if (res?.data) {
                setHistoryData(res.data);
                setTotalHistory(res.totalRecords);
            } else {
                throw new Error("Invalid response format");
            }
        } catch (error: any) {
            toast.error(error?.message || "Failed to load data");
            setHistoryData([]);
            setTotalHistory(0);
        } finally {
            setIsLoading(false);
        }
    }, [
        pageSize,
        pageIndex,
        codeFilter,
        phoneNumberFilter,
        statusFilter,
        fromDateFilter,
        toDateFilter
    ]);

    useEffect(() => {
        // Chỉ fetch khi fromDateFilter và toDateFilter đã có trên URL
        const params = new URLSearchParams(window.location.search);
        const urlFromDate = params.get("fromDate");
        const urlToDate = params.get("toDate");
        if (urlFromDate && urlToDate) {
            fetchDataHistory();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fetchDataHistory, fromDateFilter, toDateFilter]);

    // Chủ động set filter value cho table khi vào trang
    useEffect(() => {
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
    }, []);

    return (
        <TabsContent value='history'>
            <div className='relative flex min-h-[calc(100vh-240px)] flex-1 overflow-auto'>
                <LuckyDrawHistoryTable
                    data={historyData}
                    totalItems={totalHistory}
                    pageIndex={Number(pageIndex)}
                    pageSize={Number(pageSize)}
                    isLoading={isLoading}
                    columns={columns(Number(pageIndex), Number(pageSize))}
                    onReload={fetchDataHistory}
                />
            </div>
        </TabsContent>
    );
}
