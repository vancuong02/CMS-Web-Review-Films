"use client";

import { Column, ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { ILoyalty } from "@/types/loyalty.type";
import { CheckCircle, Clock, Copy, Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { STATUS_OPTIONS } from "./options";

const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Transaction ID copied to clipboard");
};

export const columns = (
    pageIndex: number,
    pageSize: number
): ColumnDef<ILoyalty>[] => [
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
        id: "phoneNumber",
        accessorKey: "msisdn",
        enableSorting: false,
        header: ({ column }: { column: Column<ILoyalty, unknown> }) => (
            <DataTableColumnHeader column={column} title='Phone Number' />
        ),
        cell: ({ row }) => <div>{row.original.msisdn || "-"}</div>,
        size: 150,
        enableColumnFilter: true,
        meta: {
            label: "Phone Number",
            placeholder: "Filter by phone number",
            variant: "text"
        }
    },
    {
        id: "packageCode",
        accessorKey: "packageCode",
        enableSorting: false,
        header: ({ column }: { column: Column<ILoyalty, unknown> }) => (
            <DataTableColumnHeader column={column} title='Package Code' />
        ),
        cell: ({ row }) => <div>{row.original.packageCode}</div>,
        meta: {
            label: "Code",
            placeholder: "Filter by code...",
            variant: "text"
        },
        enableColumnFilter: true,
        filterFn: (row, id, value) => {
            const code = row.original.packageCode.toLowerCase();
            return code.includes(value.toLowerCase());
        },
        size: 100
    },

    {
        id: "Transaction ID",
        accessorKey: "transId",
        enableSorting: false,
        header: ({ column }: { column: Column<ILoyalty, unknown> }) => (
            <DataTableColumnHeader column={column} title='Transaction ID' />
        ),
        cell: ({ row }) => {
            const transid = row.original.transId;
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
        size: 150
    },
    {
        id: "reason",
        accessorKey: "reason",
        enableSorting: false,
        header: ({ column }: { column: Column<ILoyalty, unknown> }) => (
            <DataTableColumnHeader column={column} title='Reason' />
        ),
        cell: ({ row }) => <div>{row.original.reason}</div>,
        meta: {
            label: "Reason",
            placeholder: "Filter by reason...",
            variant: "text"
        },
        enableColumnFilter: true,
        filterFn: (row, id, value) => {
            const reason = row.original.reason.toLowerCase();
            return reason.includes(value.toLowerCase());
        },
        size: 100
    },
    {
        id: "status",
        accessorKey: "status",
        enableSorting: false,
        header: ({ column }: { column: Column<ILoyalty, unknown> }) => (
            <DataTableColumnHeader column={column} title='Status' />
        ),
        cell: ({ row }) => {
            const status = row.original.status;
            // Map status value to config based on STATUS_OPTIONS
            const statusMap: Record<
                string,
                {
                    variant: "default" | "success" | "warning";
                    icon: any;
                    label: string;
                }
            > = {
                "0": {
                    variant: "default",
                    icon: Clock,
                    label: "Unprocessed"
                },
                "1": {
                    variant: "success",
                    icon: CheckCircle,
                    label: "Success"
                },
                "3": {
                    variant: "warning",
                    icon: Loader2,
                    label: "Processing"
                }
            };
            const config = statusMap[String(status)] || {
                variant: "destructive" as const,
                icon: XCircle,
                label: "Error"
            };
            const { variant, icon: Icon, label } = config;
            return (
                <div className='flex items-center'>
                    <Badge
                        variant={variant}
                        className='flex items-center gap-1'
                    >
                        <Icon className='h-3 w-3' />
                        {label}
                    </Badge>
                </div>
            );
        },
        enableColumnFilter: true,
        filterFn: (row, id, value) => {
            if (value === "-1") {
                return !["0", "1", "3"].includes(String(row.original.status));
            }
            return String(row.original.status) === value;
        },
        size: 120,
        meta: {
            label: "Status",
            variant: "select",
            options: STATUS_OPTIONS,
            placeholder: "Search status..."
        }
    },
    {
        id: "createTime",
        accessorKey: "createTime",
        enableSorting: false,
        header: ({ column }: { column: Column<ILoyalty, unknown> }) => (
            <DataTableColumnHeader column={column} title='Create Time' />
        ),
        cell: ({ row }) => (
            <div className='flex items-center gap-2'>
                <span className='font-medium'>
                    {new Date(row.original.createTime).toLocaleString("vi-VN")}
                </span>
            </div>
        ),
        size: 180
    },

    {
        id: "fromDate",
        accessorKey: "createTime",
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
        id: "toDate",
        accessorKey: "createTime",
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
