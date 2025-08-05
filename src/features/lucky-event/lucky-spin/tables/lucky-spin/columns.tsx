"use client";

import { CellAction } from "./cell-action";
import { Column, ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { CheckCircle2, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ILuckySpinList } from "@/types/lucky-spin.type";

export const columns = (
    pageIndex: number,
    pageSize: number,
    fetchData: () => Promise<void>
): ColumnDef<ILuckySpinList>[] => [
    {
        accessorKey: "No",
        header: ({ column }: { column: Column<ILuckySpinList, unknown> }) => (
            <div className='flex justify-center'>
                <DataTableColumnHeader column={column} title='No' />
            </div>
        ),
        cell: ({ row }) => {
            return (
                <div className='text-center font-medium'>
                    {row.index + 1 + Number(pageIndex - 1) * Number(pageSize)}
                </div>
            );
        },
        size: 40,
        enableSorting: false
    },
    {
        meta: {
            label: "Name"
        },
        accessorKey: "name",
        header: ({ column }: { column: Column<ILuckySpinList, unknown> }) => (
            <DataTableColumnHeader column={column} title='Name' />
        ),
        cell: ({ row }) => {
            return (
                <div className='line-clamp-1 text-sm'>
                    {row.getValue("name") || "-"}
                </div>
            );
        },
        size: 70,
        enableSorting: false
    },
    // {
    //     meta: {
    //         label: "Type",
    //         options: [
    //             { label: "Type 1", value: "1" },
    //             { label: "Type 2", value: "2" }
    //         ],
    //         placeholder: "Search type...",
    //         variant: "select"
    //     },
    //     accessorKey: "type",
    //     header: ({ column }: { column: Column<ILuckySpinList, unknown> }) => (
    //         <div className='flex justify-center'>
    //             <DataTableColumnHeader column={column} title='Type' />
    //         </div>
    //     ),
    //     cell: ({ row }) => {
    //         const type = row.getValue("type");
    //         return (
    //             <div className='text-center'>
    //                 <Badge>{type === 1 ? "Type 1" : "Type 2"}</Badge>
    //             </div>
    //         );
    //     },
    //     enableColumnFilter: true,
    //     enableSorting: false
    // },

    {
        meta: {
            label: "Start Time"
        },
        accessorKey: "startTime",
        header: ({ column }: { column: Column<ILuckySpinList, unknown> }) => (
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
        enableSorting: false
    },
    {
        meta: {
            label: "End Time"
        },
        accessorKey: "endTime",
        header: ({ column }: { column: Column<ILuckySpinList, unknown> }) => (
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
        enableSorting: false
    },

    {
        meta: {
            label: "Status",
            options: [
                { label: "Active", value: "1" },
                { label: "Inactive", value: "0" }
            ],
            placeholder: "Search status...",
            variant: "select"
        },
        accessorKey: "status",
        id: "status",
        header: ({ column }: { column: Column<ILuckySpinList, unknown> }) => (
            <div className='flex justify-center'>
                <DataTableColumnHeader column={column} title='Status' />
            </div>
        ),
        cell: ({ row }) => {
            const status = row.getValue("status");
            const Icon = status === 1 ? CheckCircle2 : XCircle;

            return (
                <div className='text-center'>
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
                </div>
            );
        },
        enableColumnFilter: true,
        enableSorting: false
    },
    {
        id: "actions",
        header: ({ column }: { column: Column<ILuckySpinList, unknown> }) => (
            <div className='flex justify-center'>
                <DataTableColumnHeader column={column} title='Action' />
            </div>
        ),
        cell: ({ row }) => (
            <div className='text-center'>
                <CellAction fetchData={fetchData} data={row.original} />
            </div>
        ),
        meta: {
            label: "Actions"
        }
    }
];
