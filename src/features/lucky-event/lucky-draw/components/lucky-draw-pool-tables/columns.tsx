"use client";

import { Column, ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { ILuckyDrawRes, IPoolLuckyDraw } from "@/types/lucky-draw.type";
import { CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { STATUS_OPTIONS } from "./options";
import { CellAction } from "./cell-action";

export const columns = (
    pageIndex: number,
    pageSize: number,
    fetchLuckyDrawPools: () => Promise<void>,
    periodId: string | number
): ColumnDef<IPoolLuckyDraw>[] => [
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
        id: "name",
        accessorKey: "name",
        enableSorting: false,
        header: ({ column }: { column: Column<IPoolLuckyDraw, unknown> }) => (
            <DataTableColumnHeader column={column} title='Name' />
        ),
        cell: ({ row }) => {
            const labels = row.original.labels;
            return (
                <div>
                    {labels?.find((item: any) => item.languageCode === "en")
                        ?.name || "-"}
                </div>
            );
        },
        meta: {
            label: "Name",
            placeholder: "Filter by name...",
            variant: "text"
        },
        enableColumnFilter: true,
        size: 150
    },
    {
        id: "Total Code",
        accessorKey: "totalCode",
        enableSorting: false,
        header: ({ column }: { column: Column<IPoolLuckyDraw, unknown> }) => (
            <DataTableColumnHeader column={column} title='Total Code' />
        ),
        cell: ({ row }) => <div>{row.original.totalCode}</div>,
        size: 120
    },
    {
        id: "Start Time",
        accessorKey: "fromTime",
        enableSorting: false,
        header: ({ column }: { column: Column<IPoolLuckyDraw, unknown> }) => (
            <DataTableColumnHeader column={column} title='From Time' />
        ),
        cell: ({ row }) => (
            <div className='flex items-center gap-2'>
                <span className='font-medium'>
                    {new Date(row.original.fromTime).toLocaleDateString(
                        "vi-VN"
                    )}
                </span>
            </div>
        ),
        size: 80
    },
    {
        id: "To Time",
        accessorKey: "toTime",
        enableSorting: false,
        header: ({ column }: { column: Column<IPoolLuckyDraw, unknown> }) => (
            <DataTableColumnHeader column={column} title='To Time' />
        ),
        cell: ({ row }) => (
            <div className='flex items-center gap-2'>
                <span className='font-medium'>
                    {new Date(row.original.toTime).toLocaleDateString("vi-VN")}
                </span>
            </div>
        ),
        size: 80
    },
    {
        id: "type",
        accessorKey: "type",
        enableSorting: false,
        header: ({ column }: { column: Column<IPoolLuckyDraw, unknown> }) => (
            <DataTableColumnHeader column={column} title='Type' />
        ),
        cell: ({ row }) => {
            const type = row.original.type;
            return (
                <Badge
                    variant={type === "WEEK" ? "success" : "destructive"}
                    className='text-xs'
                >
                    {type}
                </Badge>
            );
        },
        enableColumnFilter: true,
        size: 120,
        meta: {
            label: "Type",
            options: [
                { value: "WEEK", label: "Week" },
                { value: "MONTH", label: "Month" }
            ],
            placeholder: "Filter by type...",
            variant: "select"
        }
    },
    {
        id: "status",
        accessorKey: "status",
        header: ({ column }: { column: Column<IPoolLuckyDraw, unknown> }) => (
            <DataTableColumnHeader column={column} title='Status' />
        ),
        cell: ({ cell }) => {
            const status = cell.getValue<ILuckyDrawRes["status"]>();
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
                    {status === 1 ? "COMPLETED" : "PENDING"}
                </Badge>
            );
        },
        enableColumnFilter: true,
        enableSorting: false,
        meta: {
            label: "Status",
            variant: "select",
            options: STATUS_OPTIONS,
            placeholder: "Search status..."
        }
    },
    {
        id: "actions",
        cell: ({ row }) => (
            <CellAction
                fetchLuckyDrawPools={fetchLuckyDrawPools}
                data={row.original}
                periodId={periodId}
            />
        ),
        size: 80
    }
];
