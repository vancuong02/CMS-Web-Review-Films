"use client";

import { useQueryState } from "nuqs";
import { useCallback, useEffect, useRef, useState } from "react";
import { ResultLuckySpinTable } from ".";
import luckySpinService from "@/services/lucky-spin.service";
import { ILuckySpin } from "@/types/lucky-spin.type";
import { getDefaultDateFilterValue } from "@/components/ui/table/data-table-date-filter";
import { columns } from "./columns";

export interface WebPageOption {
    label: string;
    value: string;
}

function formatDateTime(date: number | string, forceEndOfDay = false) {
    const d = new Date(Number(date));
    if (forceEndOfDay) {
        d.setHours(23, 59, 59, 0);
    }
    const pad = (n: number) => n.toString().padStart(2, "0");
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export default function ResultLuckySpinList() {
    const [pageSize] = useQueryState("pageSize", {
        defaultValue: "50",
        history: "push"
    });

    const [pageIndex] = useQueryState("pageIndex", {
        defaultValue: "1",
        history: "push"
    });

    const [prizeTypeFilter] = useQueryState("prizeType", {
        defaultValue: "",
        history: "push"
    });

    const [statusFilter] = useQueryState("status", {
        defaultValue: "",
        history: "push"
    });

    const [userPhoneNumberFilter] = useQueryState("userPhoneNumber", {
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

    const tableRef = useRef<any>(null);
    const [data, setData] = useState<ILuckySpin[]>([]);
    const [totalRecord, setTotalRecord] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const filters = {
                pageSize: Number(pageSize),
                pageIndex: Number(pageIndex),
                ...(fromDateFilter && {
                    fromDate: formatDateTime(fromDateFilter)
                }),
                ...(toDateFilter && {
                    toDate: formatDateTime(toDateFilter, true)
                }),
                ...(prizeTypeFilter && {
                    prizeType: Array.isArray(prizeTypeFilter)
                        ? prizeTypeFilter[0]
                        : prizeTypeFilter
                }),
                ...(statusFilter && {
                    status: Array.isArray(statusFilter)
                        ? statusFilter[0]
                        : statusFilter
                }),
                ...(userPhoneNumberFilter && {
                    phoneNumber: userPhoneNumberFilter
                })
            };

            const response =
                await luckySpinService.getLuckySpinsResultByCustomerId(filters);
            setData(response.data);
            setTotalRecord(response.totalRecords);
        } catch (error) {
            setData([]);
            setTotalRecord(0);
        } finally {
            setIsLoading(false);
        }
    }, [
        pageSize,
        pageIndex,
        fromDateFilter,
        toDateFilter,
        prizeTypeFilter,
        statusFilter,
        userPhoneNumberFilter
    ]);

    useEffect(() => {
        // Chỉ fetch khi fromDateFilter và toDateFilter đã có trên URL
        const params = new URLSearchParams(window.location.search);
        const urlFromDate = params.get("fromDate");
        const urlToDate = params.get("toDate");
        if (urlFromDate && urlToDate) {
            fetchData();
        }
    }, [fetchData, fromDateFilter, toDateFilter]);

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
        <div className='relative flex min-h-[calc(100vh-240px)] flex-1 overflow-auto'>
            <ResultLuckySpinTable
                data={data}
                totalItems={totalRecord}
                pageIndex={Number(pageIndex)}
                pageSize={Number(pageSize)}
                isLoading={isLoading}
                columns={columns(Number(pageIndex), Number(pageSize))}
                onReload={fetchData}
            />
        </div>
    );
}
