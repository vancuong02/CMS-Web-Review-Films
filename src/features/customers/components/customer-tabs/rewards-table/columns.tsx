import { Column, ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ILuckySpin } from "@/types/lucky-spin.type";
import { ILuckyDraw } from "@/types/lucky-draw.type";

import { CheckCircle2, XCircle } from "lucide-react";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { PRIZE_TYPE_OPTIONS, REWARD_STATUS_OPTIONS } from "./options";

export const getSpinColumns = (
    pageIndex: number,
    pageSize: number
): ColumnDef<ILuckySpin>[] => [
    {
        accessorKey: "No",
        header: () => <div className='text-center'>No</div>,
        cell: ({ row }) => {
            return (
                <div className='text-center'>
                    {row.index + 1 + (pageIndex - 1) * pageSize}
                </div>
            );
        },
        size: 40
    },
    {
        id: "Prize",
        enableSorting: false,
        accessorKey: "prizeName",
        header: ({ column }: { column: Column<ILuckySpin, unknown> }) => (
            <DataTableColumnHeader column={column} title='Prize' />
        ),
        cell: ({ row }) => (
            <div className='flex items-center gap-2'>
                <span className='font-medium'>{row.original.prizeName}</span>
            </div>
        ),
        size: 150
    },

    {
        id: "Prize Description",
        accessorKey: "prizeDescription",
        enableSorting: false,
        header: ({ column }: { column: Column<ILuckySpin, unknown> }) => (
            <DataTableColumnHeader column={column} title='Prize Description' />
        ),
        cell: ({ row }) => {
            const content = row.original.prizeDescription;
            return (
                <div className='text-sm'>
                    {content.length > 100
                        ? content.slice(0, 100) + "..."
                        : content}
                </div>
            );
        },
        size: 200
    },

    {
        id: "prizeType",
        accessorKey: "prizeType",
        header: ({ column }: { column: Column<ILuckySpin, unknown> }) => (
            <DataTableColumnHeader column={column} title='Prize Type' />
        ),
        cell: ({ cell }) => {
            const prizeType = cell.getValue<ILuckySpin["prizeType"]>();
            const option = PRIZE_TYPE_OPTIONS.find(
                (opt) => opt.value === prizeType
            );
            return (
                <Badge variant='success'>
                    {option ? option.label : prizeType}
                </Badge>
            );
        },
        meta: {
            label: "Prize Type",
            variant: "select",
            options: PRIZE_TYPE_OPTIONS,
            placeholder: "Search prize type..."
        },
        enableColumnFilter: true,
        enableSorting: false
    },

    {
        id: "Spin Time",
        enableSorting: false,
        accessorKey: "spinTime",
        header: ({ column }: { column: Column<ILuckySpin, unknown> }) => (
            <DataTableColumnHeader column={column} title='Spin Time' />
        ),
        cell: ({ row }) => (
            <div className='flex items-center gap-2'>
                <span className='font-medium'>
                    {row.original.spinTime
                        ? new Date(row.original.spinTime).toLocaleString(
                              "vi-VN"
                          )
                        : "-"}
                </span>
            </div>
        ),
        size: 180
    },
    {
        id: "fromDate",
        accessorKey: "spinTime",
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
        accessorKey: "spinTime",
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

export const getDrawColumns = (
    pageIndex: number,
    pageSize: number
): ColumnDef<ILuckyDraw>[] => [
    {
        accessorKey: "No",
        header: () => <div className='text-center'>No</div>,
        cell: ({ row }) => {
            return (
                <div className='text-center'>
                    {row.index + 1 + (pageIndex - 1) * pageSize}
                </div>
            );
        },
        size: 40
    },

    {
        id: "code",
        enableSorting: false,
        accessorKey: "code",
        header: ({ column }: { column: Column<ILuckyDraw, unknown> }) => (
            <DataTableColumnHeader column={column} title='Code' />
        ),
        cell: ({ row }) => (
            <div className='font-medium'>{row.original.code}</div>
        ),
        meta: {
            label: "Code",
            placeholder: "Filter by code...",
            variant: "text"
        },
        enableColumnFilter: true,
        filterFn: (row, id, value) => {
            const code = String(row.original.code).toLowerCase();
            return code.includes(value.toLowerCase());
        },
        size: 150
    },

    {
        id: "Prize Level",
        enableSorting: false,
        accessorKey: "prizeLevel",
        header: ({ column }: { column: Column<ILuckyDraw, unknown> }) => (
            <DataTableColumnHeader column={column} title='Prize Level' />
        ),
        cell: ({ row }) => (
            <div className='font-medium'>{row.original.prizeLevel}</div>
        ),

        size: 100
    },

    {
        id: "Pool",
        enableSorting: false,
        accessorKey: "poolName",
        header: ({ column }: { column: Column<ILuckyDraw, unknown> }) => (
            <DataTableColumnHeader column={column} title='Pool' />
        ),
        cell: ({ row }) => (
            <div className='font-medium'>{row.original.poolName}</div>
        ),

        size: 150
    },

    {
        id: "Reward Time",
        enableSorting: false,
        accessorKey: "rewardTime",
        header: ({ column }: { column: Column<ILuckyDraw, unknown> }) => (
            <DataTableColumnHeader column={column} title='Reward Time' />
        ),
        cell: ({ row }) => (
            <div className='flex items-center gap-2'>
                <span className='font-medium'>
                    {row.original.rewardTime
                        ? new Date(row.original.rewardTime).toLocaleString(
                              "vi-VN"
                          )
                        : "-"}
                </span>
            </div>
        ),

        size: 180
    },

    {
        id: "rewardStatus",
        accessorKey: "rewardStatus",
        header: ({ column }: { column: Column<ILuckyDraw, unknown> }) => (
            <DataTableColumnHeader column={column} title='Status' />
        ),
        cell: ({ cell }) => {
            const status = cell.getValue<ILuckyDraw["rewardStatus"]>();
            const Icon = status === 1 ? CheckCircle2 : XCircle;

            return (
                <Badge
                    variant={status === 1 ? "success" : "destructive"}
                    className={cn(
                        status === 1
                            ? "bg-green-500 text-white"
                            : "bg-red-500 text-white"
                    )}
                >
                    <Icon />
                    {status === 1 ? "RECEIVED" : "PENDING"}
                </Badge>
            );
        },
        enableColumnFilter: true,
        enableSorting: false,
        meta: {
            label: "Status",
            variant: "select",
            options: REWARD_STATUS_OPTIONS,
            placeholder: "Search status..."
        }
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
