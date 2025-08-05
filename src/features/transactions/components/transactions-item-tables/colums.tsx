"use client";

import { Column, ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import { ITransactionList } from "@/types/customer.type";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Copy } from "lucide-react";
import { format } from "date-fns";

const getTransactionType = (type: string) => {
    if (type === "UNREGISTER") {
        return "Unregister";
    }
    if (type === "RENEW") {
        return "Renew";
    }
    if (type === "REGISTER") {
        return "Register";
    }
    return type;
};

const getServiceName = (serviceId: string) => {
    switch (serviceId) {
        case "MYREVIEW_DAILY":
            return "Daily Package";
        case "MYREVIEW_WEEKLY":
            return "Weekly Package";
        default:
            return serviceId;
    }
};

const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Transaction ID copied to clipboard");
};

export const TRANSACTION_TYPES = [
    { value: "UNREGISTER", label: "Unregister" },
    { value: "RENEW", label: "Renew" },
    { value: "REGISTER", label: "Register" }
];

export const SERVICE_PACKAGES = [
    { value: "MYREVIEW_DAILY", label: "Daily Package" },
    { value: "MYREVIEW_WEEKLY", label: "Weekly Package" }
];

export const getDefaultDateFilterValue = () => {
    const today = new Date();
    const fromDate = new Date(today);
    fromDate.setDate(today.getDate() - 2);
    fromDate.setHours(0, 0, 0, 0);

    const toDate = new Date(today);
    toDate.setHours(23, 59, 59, 999);

    return {
        fromDate: fromDate.getTime(),
        toDate: toDate.getTime()
    };
};

export const columns = (
    pageIndex: number,
    pageSize: number
): ColumnDef<ITransactionList>[] => [
    {
        id: "No",
        accessorKey: "No",
        header: () => <div className='text-center'>No</div>,
        cell: ({ row }) => {
            return (
                <div className='text-center'>
                    {row.index + 1 + (Number(pageIndex) - 1) * Number(pageSize)}
                </div>
            );
        },
        size: 40
    },
    {
        id: "msisdn",
        accessorKey: "msisdn",
        enableSorting: false,
        header: ({ column }: { column: Column<ITransactionList, unknown> }) => (
            <DataTableColumnHeader column={column} title='Phone Number' />
        ),
        cell: ({ row }) => {
            const msisdn = row.original.msisdn;
            return (
                <div className='flex items-center gap-2'>
                    <span className='font-mono text-sm'>{msisdn || "-"}</span>
                </div>
            );
        },
        meta: {
            label: "Phone Number",
            placeholder: "Filter by phone number...",
            variant: "text"
        },
        enableColumnFilter: true,
        size: 150
    },
    {
        id: "transid",
        accessorKey: "transid",
        enableSorting: false,
        header: ({ column }: { column: Column<ITransactionList, unknown> }) => (
            <DataTableColumnHeader column={column} title='Transaction ID' />
        ),
        cell: ({ row }) => {
            const transid = row.original.transid;
            return (
                <div className='flex items-center gap-2'>
                    <span className='font-mono text-sm'>{transid || "-"}</span>
                    {transid && (
                        <Button
                            variant='ghost'
                            size='icon'
                            className='h-6 w-6'
                            onClick={() => copyToClipboard(transid)}
                        >
                            <Copy className='h-3 w-3' />
                        </Button>
                    )}
                </div>
            );
        },
        size: 200
    },
    {
        id: "type",
        accessorKey: "type",
        enableSorting: false,
        header: ({ column }: { column: Column<ITransactionList, unknown> }) => (
            <DataTableColumnHeader column={column} title='Transaction Type' />
        ),
        cell: ({ row }) => {
            const type = row.original.actionType;
            const transactionType = getTransactionType(type || "");

            return (
                <Badge
                    variant={
                        type === "UNREGISTER"
                            ? "destructive"
                            : type === "RENEW"
                              ? "warning"
                              : "success"
                    }
                    className='text-xs'
                >
                    {transactionType}
                </Badge>
            );
        },
        meta: {
            label: "Transaction Type",
            placeholder: "Filter by type...",
            variant: "multiSelect",
            options: TRANSACTION_TYPES
        },
        enableColumnFilter: true,
        filterFn: (row, id, value) => {
            const type = row.original.actionType;
            return Array.isArray(value) ? value.includes(type) : true;
        },
        size: 150
    },
    {
        id: "params",
        accessorKey: "status",
        enableSorting: false,
        header: ({ column }: { column: Column<ITransactionList, unknown> }) => (
            <DataTableColumnHeader column={column} title='Status' />
        ),
        cell: ({ row }) => {
            const status = row.original.status;
            return (
                <Badge
                    variant={status === "SUCCESS" ? "success" : "destructive"}
                    className='text-xs'
                >
                    {status}
                </Badge>
            );
        },
        enableColumnFilter: true,
        size: 120,
        meta: {
            label: "Status",
            options: [
                { value: "SUCCESS", label: "Success" },
                { value: "FAILED", label: "Failed" }
            ],
            placeholder: "Filter by status...",
            variant: "select"
        }
    },
    {
        id: "command",
        accessorKey: "command",
        enableSorting: false,
        header: ({ column }: { column: Column<ITransactionList, unknown> }) => (
            <DataTableColumnHeader column={column} title='Command' />
        ),
        cell: ({ row }) => (
            <div className='flex items-center'>
                <Badge variant='outline' className='font-medium'>
                    {row.original.command || "-"}
                </Badge>
            </div>
        ),
        size: 100
    },
    {
        id: "serviceid",
        accessorKey: "serviceid",
        enableSorting: false,
        header: ({ column }: { column: Column<ITransactionList, unknown> }) => (
            <DataTableColumnHeader column={column} title='Service Package' />
        ),
        cell: ({ row }) => (
            <div className='flex items-center'>
                <Badge variant='default' className='font-medium'>
                    {getServiceName(row.original.serviceid || "")}
                </Badge>
            </div>
        ),
        meta: {
            label: "Service Package",
            placeholder: "Filter by package...",
            variant: "select",
            options: SERVICE_PACKAGES
        },
        enableColumnFilter: true,
        filterFn: (row, id, value) => {
            const serviceId = row.original.serviceid;
            return serviceId === value;
        },
        size: 120
    },
    {
        id: "Amount",
        accessorKey: "amount",
        enableSorting: false,
        header: ({ column }: { column: Column<ITransactionList, unknown> }) => (
            <DataTableColumnHeader column={column} title='Amount' />
        ),
        cell: ({ row }) => (
            <div className='flex items-center justify-start'>
                <Badge variant='outline' className='font-medium'>
                    {row.original.amount || "0"}
                </Badge>
            </div>
        ),
        size: 100
    },
    {
        id: "Mode",
        accessorKey: "mode",
        enableSorting: false,
        header: ({ column }: { column: Column<ITransactionList, unknown> }) => (
            <DataTableColumnHeader column={column} title='Mode' />
        ),
        cell: ({ row }) => (
            <div className='flex items-center'>
                <Badge
                    variant={
                        row.original.mode === "REAL" ? "success" : "outline"
                    }
                    className='font-medium'
                >
                    {row.original.mode || "-"}
                </Badge>
            </div>
        ),

        size: 100
    },

    {
        id: "Channel",
        accessorKey: "channel",
        enableSorting: false,
        header: ({ column }: { column: Column<ITransactionList, unknown> }) => (
            <DataTableColumnHeader column={column} title='Channel' />
        ),
        cell: ({ row }) => (
            <div className='flex items-center'>
                <Badge variant='default' className='font-medium'>
                    {row.original.channel || "-"}
                </Badge>
            </div>
        ),

        size: 100
    },
    {
        id: "Charge Time",
        accessorKey: "chargetime",
        enableSorting: false,
        header: ({ column }: { column: Column<ITransactionList, unknown> }) => (
            <DataTableColumnHeader column={column} title='Charge Time' />
        ),
        cell: ({ row }) => {
            const chargetime = row.original.chargetime;
            if (!chargetime) return <span className='font-medium'>-</span>;

            // Parse YYYYMMDDHHmmss format
            const year = chargetime.substring(0, 4);
            const month = chargetime.substring(4, 6);
            const day = chargetime.substring(6, 8);
            const hour = chargetime.substring(8, 10);
            const minute = chargetime.substring(10, 12);
            const second = chargetime.substring(12, 14);

            const date = new Date(
                `${year}-${month}-${day}T${hour}:${minute}:${second}`
            );

            return (
                <div className='flex items-center gap-2'>
                    <span className='font-medium'>
                        {format(date, "HH:mm:ss dd/MM/yyyy")}
                    </span>
                </div>
            );
        },
        size: 180
    },

    {
        id: "fromDateTransactions",
        accessorKey: "chargetime",
        enableColumnFilter: true,
        enableSorting: false,
        header: "",
        cell: () => null,
        size: 0,
        meta: {
            label: "From Date",
            placeholder: "Filter by from date...",
            variant: "date"
        },
        filterFn: () => true
    },
    {
        id: "toDateTransactions",
        accessorKey: "chargetime",
        enableColumnFilter: true,
        enableSorting: false,
        header: "",
        cell: () => null,
        size: 0,
        meta: {
            label: "To Date",
            placeholder: "Filter by to date...",
            variant: "date"
        },
        filterFn: () => true
    }
];
