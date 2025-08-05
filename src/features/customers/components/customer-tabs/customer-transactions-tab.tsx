"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { toast } from "sonner";
import { useQueryState } from "nuqs";
import { ITransaction } from "@/types/customer.type";
import customerService from "@/services/customer.service";
import { TransactionsTable } from "./transactions-table";
import { columns } from "./transactions-table/columns";
import { getDefaultDateFilterValue } from "@/components/ui/table/data-table-date-filter";

interface CustomerTransactionsTabProps {
    customerId: number;
    isActive: boolean;
}

interface Filters {
    pageSize: number;
    pageIndex: number;
    userId: number;
    command?: string;
    type?: string;
    serviceid?: string;
    fromDate?: string;
    toDate?: string;
    params?: string;
}

function formatDateTime(date: number | string, forceEndOfDay = false) {
    const d = new Date(Number(date));
    if (forceEndOfDay) {
        d.setHours(23, 59, 59, 0);
    }
    const pad = (n: number) => n.toString().padStart(2, "0");
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export default function CustomerTransactionsTab({
    customerId,
    isActive
}: CustomerTransactionsTabProps) {
    const [pageSize] = useQueryState("pageSize", {
        defaultValue: "50",
        history: "push"
    });

    const [pageIndex] = useQueryState("pageIndex", {
        defaultValue: "1",
        history: "push"
    });

    const [commandFilter] = useQueryState("command", {
        defaultValue: "",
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

    const [statusFilter] = useQueryState("status", {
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

    const [transactions, setTransactions] = useState<ITransaction[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [totalTransactions, setTotalTransactions] = useState(0);
    const [totalRegister, setTotalRegister] = useState(0);
    const [totalRenew, setTotalRenew] = useState(0);
    const [totalRenewFailed, setTotalRenewFailed] = useState(0);
    const [totalUnRegister, setTotalUnRegister] = useState(0);
    const [totalAmount, setTotalAmount] = useState(0);

    const tableRef = useRef<any>(null);

    const fetchTransactions = useCallback(async () => {
        try {
            setIsLoading(true);

            const filters: Filters = {
                pageSize: Number(pageSize),
                pageIndex: Number(pageIndex),
                userId: customerId
            };

            if (commandFilter) {
                filters.command = String(commandFilter);
            }

            if (typeFilter) {
                filters.type = String(typeFilter);
            }

            if (serviceFilter) {
                filters.serviceid = String(serviceFilter);
            }

            if (statusFilter) {
                filters.params = String(statusFilter);
            }

            if (fromDateFilter) {
                filters.fromDate = formatDateTime(fromDateFilter);
            }

            if (toDateFilter) {
                filters.toDate = formatDateTime(toDateFilter, true);
            }

            const res =
                await customerService.getTransactionsByCustomerId(filters);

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
            toast.error(error?.message || "Failed to load data");
            setTransactions([]);
            setTotalTransactions(0);
        } finally {
            setIsLoading(false);
        }
    }, [
        pageSize,
        pageIndex,
        commandFilter,
        typeFilter,
        serviceFilter,
        statusFilter,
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
            fetchTransactions();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fetchTransactions, fromDateFilter, toDateFilter]);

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
        <div className='relative flex h-[calc(100vh-240px)] min-h-[500px] flex-1 flex-col space-y-4 overflow-auto'>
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
                        {totalRenew ? totalRenew.toLocaleString("vi-VN") : 0}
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
                    <span className='text-xs text-gray-500'>Cancellations</span>
                    <span className='mt-1 text-base font-bold text-orange-600'>
                        {totalUnRegister
                            ? totalUnRegister.toLocaleString("vi-VN")
                            : 0}
                    </span>
                </div>
                <div className='flex flex-col items-center rounded-lg border px-2 py-3 shadow-sm sm:px-3 sm:py-2'>
                    <span className='text-xs text-gray-500'>Total Amount</span>
                    <span className='mt-1 text-base font-bold text-green-700'>
                        {totalAmount ? totalAmount.toLocaleString("vi-VN") : 0}{" "}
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
                onReload={fetchTransactions}
            />
        </div>
    );
}
