"use client";

import { Column, ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { ICode } from "@/types/codes.type";

export const columns = (
    pageIndex: number,
    pageSize: number
): ColumnDef<ICode>[] => [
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
        id: "code",
        accessorKey: "code",
        enableSorting: false,
        header: ({ column }: { column: Column<ICode, unknown> }) => (
            <DataTableColumnHeader column={column} title='Code' />
        ),
        cell: ({ row }) => <div>{row.original.code}</div>,
        meta: {
            label: "Code",
            placeholder: "Filter by code...",
            variant: "text"
        },
        enableColumnFilter: true,
        filterFn: (row, id, value) => {
            const code = row.original.code.toLowerCase();
            return code.includes(value.toLowerCase());
        },
        size: 100
    },

    {
        id: "Obtain Time",
        accessorKey: "obtainTime",
        enableSorting: false,
        header: ({ column }: { column: Column<ICode, unknown> }) => (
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
