"use client";

import { Column, ColumnDef } from "@tanstack/react-table";
import { ILuckySpinHistory } from "@/types/lucky-spin.type";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
export const columns = (
    pageIndex: number,
    pageSize: number
): ColumnDef<ILuckySpinHistory>[] => [
    {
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
        id: "Content",
        accessorKey: "content",
        enableSorting: false,
        header: ({
            column
        }: {
            column: Column<ILuckySpinHistory, unknown>;
        }) => (
            <DataTableColumnHeader column={column} title='Prize Description' />
        ),
        cell: ({ row }) => {
            const content = row.original.content;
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
        id: "Quantity",
        accessorKey: "quantity",
        enableSorting: false,
        header: ({
            column
        }: {
            column: Column<ILuckySpinHistory, unknown>;
        }) => <DataTableColumnHeader column={column} title='Quantity' />,
        cell: ({ row }) => <div>{row.original.quantity}</div>,

        size: 100
    },
    {
        id: "Record Time",
        enableSorting: false,
        accessorKey: "recordTime",
        header: ({
            column
        }: {
            column: Column<ILuckySpinHistory, unknown>;
        }) => <DataTableColumnHeader column={column} title='Record Time' />,
        cell: ({ row }) => (
            <div className='flex items-center gap-2'>
                <span className='font-medium'>
                    {row.original.recordTime
                        ? new Date(row.original.recordTime).toLocaleString(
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
        accessorKey: "recordTime",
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
        accessorKey: "recordTime",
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
