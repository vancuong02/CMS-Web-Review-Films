"use client";

import { Column, ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { ILuckyDrawCode } from "@/types/lucky-draw.type";
import { Badge } from "@/components/ui/badge";

export const REWARD_STATUS_OPTIONS = [
    { value: "1", label: "Available" },
    { value: "0", label: "Unavailable" }
];

export const columns = (
    pageIndex: number,
    pageSize: number
): ColumnDef<ILuckyDrawCode>[] => [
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
        accessorKey: "userPhoneNumber",
        enableSorting: false,
        header: ({ column }: { column: Column<ILuckyDrawCode, unknown> }) => (
            <DataTableColumnHeader column={column} title='Phone Number' />
        ),
        cell: ({ row }) => <div>{row.original.userPhoneNumber}</div>,
        meta: {
            label: "Phone Number",
            placeholder: "Filter by phone number...",
            variant: "text"
        },
        enableColumnFilter: true,
        size: 150
    },
    {
        id: "content",
        accessorKey: "content",
        enableSorting: false,
        header: ({ column }: { column: Column<ILuckyDrawCode, unknown> }) => (
            <DataTableColumnHeader column={column} title='Content' />
        ),
        cell: ({ row }) => <div>{row.original.content}</div>,
        size: 150
    },
    {
        id: "code",
        accessorKey: "code",
        enableSorting: false,
        header: ({ column }: { column: Column<ILuckyDrawCode, unknown> }) => (
            <DataTableColumnHeader column={column} title='Code' />
        ),
        cell: ({ row }) => <div className='font-mono'>{row.original.code}</div>,
        meta: {
            label: "Code",
            placeholder: "Filter by code...",
            variant: "text"
        },
        enableColumnFilter: true,
        size: 120
    },
    {
        id: "usedWeekly",
        accessorKey: "usedWeekly",
        enableSorting: false,
        header: ({ column }: { column: Column<ILuckyDrawCode, unknown> }) => (
            <DataTableColumnHeader column={column} title='Used Weekly' />
        ),
        cell: ({ row }) => (
            <div className='flex flex-col'>
                <span className='font-medium'>{row.original.usedWeekly}</span>
            </div>
        ),
        size: 150
    },
    {
        id: "usedMonthly",
        accessorKey: "usedMonthly",
        enableSorting: false,
        header: ({ column }: { column: Column<ILuckyDrawCode, unknown> }) => (
            <DataTableColumnHeader column={column} title='Used Monthly' />
        ),
        cell: ({ row }) => (
            <div className='flex flex-col'>
                <span className='font-medium'>{row.original.usedMonthly}</span>
            </div>
        ),
        size: 150
    },
    {
        id: "Obtain Time",
        accessorKey: "obtainTime",
        enableSorting: false,
        header: ({ column }: { column: Column<ILuckyDrawCode, unknown> }) => (
            <DataTableColumnHeader column={column} title='Obtain Time' />
        ),
        cell: ({ row }) => (
            <div className='flex items-center gap-2'>
                <span className='font-medium'>
                    {new Date(row.original.obtainTime).toLocaleString("vi-VN")}
                </span>
            </div>
        ),
        size: 180
    },

    {
        id: "status",
        accessorKey: "status",
        enableSorting: false,
        header: ({ column }: { column: Column<ILuckyDrawCode, unknown> }) => (
            <DataTableColumnHeader column={column} title='Status' />
        ),
        cell: ({ row }) => {
            const status = row.original.status;
            return (
                <Badge
                    variant={status === 1 ? "success" : "warning"}
                    className='text-xs'
                >
                    {status === 1 ? "Available" : "Unavailable"}
                </Badge>
            );
        },
        meta: {
            label: "Status",
            variant: "select",
            options: REWARD_STATUS_OPTIONS,
            placeholder: "Filter by status..."
        },
        enableColumnFilter: true,
        size: 100
    },

    {
        id: "fromDate",
        accessorKey: "obtainTime",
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
        accessorKey: "obtainTime",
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
