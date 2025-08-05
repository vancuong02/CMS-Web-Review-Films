"use client";

import { useQueryState } from "nuqs";
import { useCallback, useEffect, useState, useRef } from "react";
import { toast } from "sonner";
import { getDefaultDateFilterValue } from "@/components/ui/table/data-table-date-filter";
import customerService from "@/services/customer.service";
import { columns } from "./components/loyalty-item-tables/columns";
import { ILoyalty } from "@/types/loyalty.type";
import { LoyaltyTable } from "./components/loyalty-item-tables";

interface Filters {
    pageSize: number;
    pageIndex: number;
    phoneNumber?: string;
    fromDate?: string;
    toDate?: string;
    reason?: string;
    status?: number;
    packageCode?: string;
}

function formatDateTime(date: number | string, forceEndOfDay = false) {
    const d = new Date(Number(date));
    if (forceEndOfDay) {
        d.setHours(23, 59, 59, 0);
    }
    const pad = (n: number) => n.toString().padStart(2, "0");
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export default function LoyaltyPage() {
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

    const [loyaltyList, setLoyaltyList] = useState<ILoyalty[]>([]);
    const [totalLoyalty, setTotalLoyalty] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [isExporting, setIsExporting] = useState(false);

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

            const res = await customerService.historyLoyaltyByCustomerId(
                filters,
                {
                    timeout: 60000
                }
            );

            if (res?.data) {
                setLoyaltyList(res.data);
                setTotalLoyalty(res.totalRecords);
            } else {
                throw new Error("Invalid response format");
            }
        } catch (error: any) {
            toast.error(error?.message || "Failed to load data");
            setLoyaltyList([]);
            setTotalLoyalty(0);
        } finally {
            setIsLoading(false);
        }
    }, [
        pageSize,
        pageIndex,
        fromDateFilter,
        toDateFilter,
        phoneNumberFilter,
        filterReason,
        filterStatus,
        filterPackageCode
    ]);

    useEffect(() => {
        // Chỉ fetch khi fromDateFilter và toDateFilter đã có trên URL
        const params = new URLSearchParams(window.location.search);
        const urlFromDate = params.get("fromDate");
        const urlToDate = params.get("toDate");
        if (urlFromDate && urlToDate) {
            fetchData();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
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
        <>
            {isExporting && (
                <div className='fixed inset-0 z-50 mb-0 flex items-center justify-center bg-white/60 backdrop-blur-sm'>
                    <div className='flex flex-col items-center rounded-xl border bg-white px-8 py-6 shadow-lg'>
                        <svg
                            className='mb-3 h-8 w-8 animate-spin text-blue-500'
                            xmlns='http://www.w3.org/2000/svg'
                            fill='none'
                            viewBox='0 0 24 24'
                        >
                            <circle
                                className='opacity-25'
                                cx='12'
                                cy='12'
                                r='10'
                                stroke='currentColor'
                                strokeWidth='4'
                            ></circle>
                            <path
                                className='opacity-75'
                                fill='currentColor'
                                d='M4 12a8 8 0 018-8v8z'
                            ></path>
                        </svg>
                        <span className='text-base font-medium text-gray-700'>
                            Exporting Excel file, please wait...
                        </span>
                    </div>
                </div>
            )}
            <div className='relative flex min-h-[calc(100vh-240px)] flex-1 overflow-auto'>
                <LoyaltyTable
                    data={loyaltyList}
                    totalItems={totalLoyalty}
                    pageIndex={Number(pageIndex)}
                    pageSize={Number(pageSize)}
                    isLoading={isLoading}
                    columns={columns(Number(pageIndex), Number(pageSize))}
                    onReload={fetchData}
                    exportParams={{
                        pageSize: Number(pageSize),
                        pageIndex: Number(pageIndex),
                        phoneNumber: String(phoneNumberFilter) || "",
                        fromDate: formatDateTime(fromDateFilter),
                        toDate: formatDateTime(toDateFilter, true),
                        reason: String(filterReason) || "",
                        status: Number(filterStatus) || "",
                        packageCode: String(filterPackageCode) || ""
                    }}
                    isExporting={isExporting}
                    setIsExporting={setIsExporting}
                />
            </div>
        </>
    );
}
