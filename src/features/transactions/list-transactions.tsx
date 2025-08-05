"use client";

import { useQueryState } from "nuqs";
import { useCallback, useEffect, useState, useRef } from "react";
import { toast } from "sonner";
import { getDefaultDateFilterValueTransactions } from "@/components/ui/table/data-table-date-filter";
import { ITransactionList } from "@/types/customer.type";
import { columns } from "./components/transactions-item-tables/colums";
import { TransactionsTable } from "./components/transactions-item-tables";
import customerService from "@/services/customer.service";

interface Filters {
    pageSize: number;
    pageIndex: number;
    type?: string;
    serviceid?: string;
    username?: string;
    phoneNumber?: string;
    params?: string;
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

export default function TransactionsListingPage() {
    const [pageSize] = useQueryState("pageSize", {
        defaultValue: "50",
        history: "push"
    });

    const [pageIndex] = useQueryState("pageIndex", {
        defaultValue: "1",
        history: "push"
    });

    const [typeFilter] = useQueryState("type", {
        defaultValue: "",
        history: "push"
    });

    const [serviceFilter] = useQueryState("serviceid", {
        defaultValue: "",
        history: "push"
    });

    const [msisdnFilter] = useQueryState("msisdn", {
        defaultValue: "",
        history: "push"
    });

    const [statusFilter] = useQueryState("params", {
        defaultValue: "",
        history: "push"
    });

    const [usernameFilter] = useQueryState("username", {
        history: "push"
    });

    const defaultFromDate = String(
        getDefaultDateFilterValueTransactions("fromDate")
    );
    const defaultToDate = String(
        getDefaultDateFilterValueTransactions("toDate")
    );

    const [fromDateFilter] = useQueryState("fromDateTransactions", {
        defaultValue: defaultFromDate,
        history: "push"
    });
    const [toDateFilter] = useQueryState("toDateTransactions", {
        defaultValue: defaultToDate,
        history: "push"
    });

    const [transactions, setTransactions] = useState<ITransactionList[]>([]);
    const [totalTransactions, setTotalTransactions] = useState(0);
    const [totalRegister, setTotalRegister] = useState(0);
    const [totalRenew, setTotalRenew] = useState(0);
    const [totalRenewFailed, setTotalRenewFailed] = useState(0);
    const [totalUnRegister, setTotalUnRegister] = useState(0);
    const [totalAmount, setTotalAmount] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [isExporting, setIsExporting] = useState(false);

    const tableRef = useRef<any>(null);
    const abortControllerRef = useRef<AbortController | null>(null);

    const fetchData = useCallback(async () => {
        // Hủy API call trước đó nếu có
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }

        // Tạo AbortController mới cho API call hiện tại
        abortControllerRef.current = new AbortController();
        const currentController = abortControllerRef.current;

        try {
            setIsLoading(true);

            const filters: Filters = {
                pageSize: Number(pageSize),
                pageIndex: Number(pageIndex)
            };

            if (typeFilter) {
                if (Array.isArray(typeFilter)) {
                    filters.type = typeFilter.join(",");
                } else {
                    filters.type = String(typeFilter);
                }
            }

            if (serviceFilter) {
                filters.serviceid = String(serviceFilter);
            }

            if (msisdnFilter) {
                filters.phoneNumber = String(msisdnFilter);
            }

            if (statusFilter) {
                filters.params = String(statusFilter);
            }

            if (usernameFilter) {
                filters.username = String(usernameFilter);
            }

            if (fromDateFilter) {
                filters.fromDate = formatDateTime(fromDateFilter);
            }

            if (toDateFilter) {
                filters.toDate = formatDateTime(toDateFilter, true);
            }

            const res = await customerService.getTransactionsList(filters, {
                timeout: 60000,
                signal: abortControllerRef.current.signal
            });

            if (res?.data) {
                setTransactions(res.data);
                setTotalTransactions(res.totalRecords);
                setTotalRegister(res.totalRegister);
                setTotalRenew(res.totalRenew);
                setTotalRenewFailed(res.totalRenewFailed);
                setTotalUnRegister(res.totalUnRegister);
                setTotalAmount(res.totalAmount);
            } else {
                throw new Error("Invalid response format");
            }
        } catch (error: any) {
            // Không hiển thị error nếu request bị hủy
            if (error.name === "AbortError") {
                return;
            }

            // toast.error(error?.message || "Failed to load data");
            setTransactions([]);
            setTotalTransactions(0);
            setTotalRegister(0);
            setTotalRenew(0);
            setTotalRenewFailed(0);
            setTotalUnRegister(0);
            setTotalAmount(0);
        } finally {
            // Chỉ set loading false nếu đây vẫn là controller hiện tại
            if (abortControllerRef.current === currentController) {
                setIsLoading(false);
            }
        }
    }, [
        pageSize,
        pageIndex,
        typeFilter,
        serviceFilter,
        msisdnFilter,
        statusFilter,
        usernameFilter,
        fromDateFilter,
        toDateFilter
    ]);

    useEffect(() => {
        // Chỉ fetch khi fromDateFilter và toDateFilter đã có trên URL
        const params = new URLSearchParams(window.location.search);
        const urlFromDate = params.get("fromDateTransactions");
        const urlToDate = params.get("toDateTransactions");
        if (urlFromDate && urlToDate) {
            fetchData();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fetchData, fromDateFilter, toDateFilter]);

    // Cleanup khi component unmount
    useEffect(() => {
        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, []);

    // Chủ động set filter value cho table khi vào trang
    useEffect(() => {
        if (tableRef.current) {
            const table = tableRef.current;
            if (!table.getColumn("fromDateTransactions")?.getFilterValue()) {
                table
                    .getColumn("fromDateTransactions")
                    ?.setFilterValue(
                        getDefaultDateFilterValueTransactions("fromDate")
                    );
            }
            if (!table.getColumn("toDateTransactions")?.getFilterValue()) {
                table
                    .getColumn("toDateTransactions")
                    ?.setFilterValue(
                        getDefaultDateFilterValueTransactions("toDate")
                    );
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

            <div className='relative flex h-[calc(100vh-240px)] min-h-[750px] flex-1 flex-col overflow-auto'>
                <div className='mb-2 grid w-full grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6'>
                    <div className='flex flex-col items-center rounded-lg border px-2 py-3 shadow-sm sm:px-3 sm:py-2'>
                        <span className='text-xs text-gray-500'>
                            Total Transactions
                        </span>
                        <span className='text-foreground mt-1 text-base font-bold'>
                            {totalTransactions.toLocaleString("vi-VN") || 0}
                        </span>
                    </div>
                    <div className='flex flex-col items-center rounded-lg border px-2 py-3 shadow-sm sm:px-3 sm:py-2'>
                        <span className='text-xs text-gray-500'>
                            Successful Subscriptions
                        </span>
                        <span className='mt-1 text-base font-bold text-blue-600'>
                            {totalRegister
                                ? totalRegister.toLocaleString("vi-VN")
                                : 0}
                        </span>
                    </div>
                    <div className='flex flex-col items-center rounded-lg border px-2 py-3 shadow-sm sm:px-3 sm:py-2'>
                        <span className='text-xs text-gray-500'>
                            Renewal Success
                        </span>
                        <span className='mt-1 text-base font-bold text-green-600'>
                            {totalRenew
                                ? totalRenew.toLocaleString("vi-VN")
                                : 0}
                        </span>
                    </div>
                    <div className='flex flex-col items-center rounded-lg border px-2 py-3 shadow-sm sm:px-3 sm:py-2'>
                        <span className='text-xs text-gray-500'>
                            Renewal Failed
                        </span>
                        <span className='mt-1 text-base font-bold text-red-600'>
                            {totalRenewFailed
                                ? totalRenewFailed.toLocaleString("vi-VN")
                                : 0}
                        </span>
                    </div>
                    <div className='flex flex-col items-center rounded-lg border px-2 py-3 shadow-sm sm:px-3 sm:py-2'>
                        <span className='text-xs text-gray-500'>
                            Cancellations
                        </span>
                        <span className='mt-1 text-base font-bold text-orange-600'>
                            {totalUnRegister
                                ? totalUnRegister.toLocaleString("vi-VN")
                                : 0}
                        </span>
                    </div>
                    <div className='flex flex-col items-center rounded-lg border px-2 py-3 shadow-sm sm:px-3 sm:py-2'>
                        <span className='text-xs text-gray-500'>
                            Total Amount
                        </span>
                        <span className='mt-1 text-base font-bold text-green-700'>
                            {totalAmount
                                ? totalAmount.toLocaleString("vi-VN")
                                : 0}{" "}
                            Ks
                        </span>
                    </div>
                </div>
                <TransactionsTable
                    data={transactions}
                    totalItems={totalTransactions}
                    pageIndex={Number(pageIndex)}
                    pageSize={Number(pageSize)}
                    isLoading={isLoading}
                    columns={columns(Number(pageIndex), Number(pageSize))}
                    onReload={fetchData}
                    exportParams={{
                        pageSize: Number(pageSize),
                        pageIndex: Number(pageIndex),
                        type: Array.isArray(typeFilter)
                            ? typeFilter.join(",")
                            : String(typeFilter) || "",
                        params: String(statusFilter) || "",
                        serviceid: String(serviceFilter) || "",
                        phoneNumber: String(msisdnFilter) || "",
                        fromDate: formatDateTime(fromDateFilter),
                        toDate: formatDateTime(toDateFilter, true)
                    }}
                    isExporting={isExporting}
                    setIsExporting={setIsExporting}
                />
            </div>
        </>
    );
}
