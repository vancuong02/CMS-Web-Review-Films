"use client";

import { useQueryState } from "nuqs";
import { useCallback, useEffect, useState, useRef } from "react";
import { toast } from "sonner";
import { getDefaultDateFilterValueTransactions } from "@/components/ui/table/data-table-date-filter";
import { columns } from "./components/sms-item-tables/columns";
import { SmsTable } from "./components/sms-item-tables";
import customerService from "@/services/customer.service";
import { ISms } from "@/types/sms.type";

interface Filters {
    pageSize: number;
    pageIndex: number;
    phoneNumber?: string;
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

export default function SmsPage() {
    const [pageSize] = useQueryState("pageSize", {
        defaultValue: "50",
        history: "push"
    });

    const [pageIndex] = useQueryState("pageIndex", {
        defaultValue: "1",
        history: "push"
    });

    const [phoneNumberFilter] = useQueryState("phoneNumber", {
        defaultValue: "",
        history: "push"
    });

    const defaultFromDate = String(
        getDefaultDateFilterValueTransactions("fromDate")
    );
    const defaultToDate = String(
        getDefaultDateFilterValueTransactions("toDate")
    );

    const [fromDateFilter] = useQueryState("fromDateSms", {
        defaultValue: defaultFromDate,
        history: "push"
    });
    const [toDateFilter] = useQueryState("toDateSms", {
        defaultValue: defaultToDate,
        history: "push"
    });

    const [smsList, setSmsList] = useState<ISms[]>([]);
    const [totalSms, setTotalSms] = useState(0);
    const [isLoading, setIsLoading] = useState(false);

    const tableRef = useRef<any>(null);

    const fetchData = useCallback(async () => {
        try {
            setIsLoading(true);

            const filters: Filters = {
                pageSize: Number(pageSize),
                pageIndex: Number(pageIndex)
            };

            if (phoneNumberFilter) {
                filters.phoneNumber = phoneNumberFilter;
            }

            if (fromDateFilter) {
                filters.fromDate = formatDateTime(fromDateFilter);
            }

            if (toDateFilter) {
                filters.toDate = formatDateTime(toDateFilter, true);
            }

            const res = await customerService.historySmsByCustomerId(filters);

            if (res?.data) {
                setSmsList(res.data);
                setTotalSms(res.totalRecords);
            } else {
                throw new Error("Invalid response format");
            }
        } catch (error: any) {
            toast.error(error?.message || "Failed to load data");
            setSmsList([]);
            setTotalSms(0);
        } finally {
            setIsLoading(false);
        }
    }, [pageSize, pageIndex, fromDateFilter, toDateFilter, phoneNumberFilter]);

    useEffect(() => {
        // Chỉ fetch khi fromDateFilter và toDateFilter đã có trên URL
        const params = new URLSearchParams(window.location.search);
        const urlFromDate = params.get("fromDateSms");
        const urlToDate = params.get("toDateSms");
        if (urlFromDate && urlToDate) {
            fetchData();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fetchData, fromDateFilter, toDateFilter]);

    // Chủ động set filter value cho table khi vào trang
    useEffect(() => {
        if (tableRef.current) {
            const table = tableRef.current;
            if (!table.getColumn("fromDateSms")?.getFilterValue()) {
                table
                    .getColumn("fromDateSms")
                    ?.setFilterValue(
                        getDefaultDateFilterValueTransactions("fromDate")
                    );
            }
            if (!table.getColumn("toDateSms")?.getFilterValue()) {
                table
                    .getColumn("toDateSms")
                    ?.setFilterValue(
                        getDefaultDateFilterValueTransactions("toDate")
                    );
            }
        }
    }, []);

    return (
        <>
            <div className='relative flex min-h-[calc(100vh-240px)] flex-1 overflow-auto'>
                <SmsTable
                    data={smsList}
                    totalItems={totalSms}
                    pageIndex={Number(pageIndex)}
                    pageSize={Number(pageSize)}
                    isLoading={isLoading}
                    columns={columns(Number(pageIndex), Number(pageSize))}
                    onReload={fetchData}
                />
            </div>
        </>
    );
}
