"use client";

import { Column, ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { ILuckyDrawHistory } from "@/types/lucky-draw.type";
import { Badge } from "@/components/ui/badge";

export const REWARD_STATUS_OPTIONS = [
    { value: "0", label: "Pending" },
    { value: "1", label: "Received" }
];

export const columns = (
    pageIndex: number,
    pageSize: number
): ColumnDef<ILuckyDrawHistory>[] => [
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
        header: ({
            column
        }: {
            column: Column<ILuckyDrawHistory, unknown>;
        }) => <DataTableColumnHeader column={column} title='Phone Number' />,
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
        id: "code",
        accessorKey: "code",
        enableSorting: false,
        header: ({
            column
        }: {
            column: Column<ILuckyDrawHistory, unknown>;
        }) => <DataTableColumnHeader column={column} title='Code' />,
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
        id: "Pool Name",
        accessorKey: "poolName",
        enableSorting: false,
        header: ({
            column
        }: {
            column: Column<ILuckyDrawHistory, unknown>;
        }) => <DataTableColumnHeader column={column} title='Pool' />,
        cell: ({ row }) => (
            <div className='flex flex-col'>
                <span className='font-medium'>{row.original.poolName}</span>
                <span className='text-muted-foreground text-xs'>
                    {row.original.poolType}
                </span>
            </div>
        ),
        size: 150
    },
    {
        id: "Prize Level",
        accessorKey: "prizeLevel",
        enableSorting: false,
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title='Prize Level' />
        ),
        cell: ({ row }) => (
            <div className='flex flex-col'>
                <span className='font-medium'>
                    {row.original.prizeLevelName}
                </span>
                <span className='text-muted-foreground text-xs'>
                    Level: {row.original.prizeLevel}
                </span>
            </div>
        ),
        size: 200
    },
    {
        id: "Prizes",
        accessorKey: "prizes",
        enableSorting: false,
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title='Prizes' />
        ),
        cell: ({ row }) => (
            <div className='flex flex-col gap-1'>
                {row.original.prizes && row.original.prizes.length > 0 ? (
                    row.original.prizes.map((prize, idx) => (
                        <span key={idx} className='text-medium'>
                            {prize.name} <b>x{prize.quantity}</b>
                        </span>
                    ))
                ) : (
                    <span className='text-muted-foreground text-xs'>-</span>
                )}
            </div>
        ),
        size: 180
    },
    {
        id: "rewardStatus",
        accessorKey: "rewardStatus",
        enableSorting: false,
        header: ({
            column
        }: {
            column: Column<ILuckyDrawHistory, unknown>;
        }) => <DataTableColumnHeader column={column} title='Status' />,
        cell: ({ row }) => {
            const status = row.original.rewardStatus;
            return (
                <Badge
                    variant={status === 1 ? "success" : "warning"}
                    className='text-xs'
                >
                    {status === 1 ? "Received" : "Pending"}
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
        id: "rewardTime",
        accessorKey: "rewardTime",
        enableSorting: false,
        header: ({
            column
        }: {
            column: Column<ILuckyDrawHistory, unknown>;
        }) => <DataTableColumnHeader column={column} title='Reward Time' />,
        cell: ({ row }) => (
            <div>
                {row.original.rewardTime
                    ? new Date(row.original.rewardTime).toLocaleString("vi-VN")
                    : "-"}
            </div>
        ),

        size: 180
    },

    {
        id: "fromDate",
        accessorKey: "rewardTime",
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
        accessorKey: "rewardTime",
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
