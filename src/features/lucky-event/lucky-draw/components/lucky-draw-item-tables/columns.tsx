"use client";

import { Column, ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { ILuckyDrawRes } from "@/types/lucky-draw.type";
import { CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { STATUS_OPTIONS } from "./options";
import { CellAction } from "./cell-action";

export const columns = (
    pageIndex: number,
    pageSize: number,
    fetchLuckyDraws: () => Promise<void>
): ColumnDef<ILuckyDrawRes>[] => [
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
        header: ({ column }: { column: Column<ILuckyDrawRes, unknown> }) => (
            <DataTableColumnHeader column={column} title='Name' />
        ),
        cell: ({ row }) => <div>{row.original.name}</div>,
        meta: {
            label: "Name",
            placeholder: "Filter by name...",
            variant: "text"
        },
        enableColumnFilter: true,
        size: 150
    },
    {
        id: "Limit Reward",
        accessorKey: "limitReward",
        enableSorting: false,
        header: ({ column }: { column: Column<ILuckyDrawRes, unknown> }) => (
            <DataTableColumnHeader column={column} title='Limit Reward' />
        ),
        cell: ({ row }) => <div>{row.original.limitReward}</div>,
        size: 120
    },
    {
        id: "Start Time",
        accessorKey: "startTime",
        enableSorting: false,
        header: ({ column }: { column: Column<ILuckyDrawRes, unknown> }) => (
            <DataTableColumnHeader column={column} title='Start Time' />
        ),
        cell: ({ row }) => {
            const date = new Date(row.original.startTime);
            const formatted = `${date.getDate().toString().padStart(2, "0")}/${(date.getMonth() + 1).toString().padStart(2, "0")}/${date.getFullYear()}`;
            return (
                <div className='flex items-center gap-2'>
                    <span className='font-medium'>{formatted}</span>
                </div>
            );
        },
        size: 80
    },
    {
        id: "End Time",
        accessorKey: "endTime",
        enableSorting: false,
        header: ({ column }: { column: Column<ILuckyDrawRes, unknown> }) => (
            <DataTableColumnHeader column={column} title='End Time' />
        ),
        cell: ({ row }) => {
            const date = new Date(row.original.endTime);
            const formatted = `${date.getDate().toString().padStart(2, "0")}/${(date.getMonth() + 1).toString().padStart(2, "0")}/${date.getFullYear()}`;
            return (
                <div className='flex items-center gap-2'>
                    <span className='font-medium'>{formatted}</span>
                </div>
            );
        },
        size: 80
    },
    {
        id: "status",
        accessorKey: "status",
        header: ({ column }: { column: Column<ILuckyDrawRes, unknown> }) => (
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
                    {status === 1 ? "ACTIVE" : "INACTIVE"}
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
        header: ({ column }: { column: Column<ILuckyDrawRes, unknown> }) => (
            <div className='flex justify-center'>
                {" "}
                <DataTableColumnHeader column={column} title='Action' />
            </div>
        ),
        cell: ({ row }) => (
            <div className='text-center'>
                <CellAction
                    fetchLuckyDraws={fetchLuckyDraws}
                    data={row.original}
                />
            </div>
        )
    }
];
