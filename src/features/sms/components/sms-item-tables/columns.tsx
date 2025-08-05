"use client";

import { Column, ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { ISms } from "@/types/sms.type";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger
} from "@/components/ui/tooltip";

export const columns = (
    pageIndex: number,
    pageSize: number
): ColumnDef<ISms>[] => [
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
        id: "phoneNumber",
        accessorKey: "msisdn",
        enableSorting: false,
        header: ({ column }: { column: Column<ISms, unknown> }) => (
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
        id: "Content",
        accessorKey: "content",
        enableSorting: false,
        header: ({ column }: { column: Column<ISms, unknown> }) => (
            <DataTableColumnHeader column={column} title='Content' />
        ),
        cell: ({ row }) => (
            <Tooltip>
                <TooltipTrigger asChild>
                    <div className='w-full cursor-pointer whitespace-normal sm:max-w-xl sm:truncate'>
                        {row.original.content}
                    </div>
                </TooltipTrigger>
                <TooltipContent align='start'>
                    {row.original.content}
                </TooltipContent>
            </Tooltip>
        ),
        size: 200
    },
    {
        id: "Short Code",
        accessorKey: "shortcode",
        enableSorting: false,
        header: ({ column }: { column: Column<ISms, unknown> }) => (
            <DataTableColumnHeader column={column} title='Short Code' />
        ),
        cell: ({ row }) => <div>{row.original.shortcode}</div>,
        size: 100
    },
    {
        id: "Params",
        accessorKey: "params",
        enableSorting: false,
        header: ({ column }: { column: Column<ISms, unknown> }) => (
            <DataTableColumnHeader column={column} title='Params' />
        ),
        cell: ({ row }) => <div>{row.original.params}</div>,
        size: 100
    },

    {
        id: "Created Time",
        accessorKey: "createdTime",
        enableSorting: false,
        header: ({ column }: { column: Column<ISms, unknown> }) => (
            <DataTableColumnHeader column={column} title='Created Time' />
        ),
        cell: ({ row }) => (
            <div className='flex items-center gap-2'>
                <span className='font-medium'>
                    {new Date(row.original.createdTime).toLocaleString("vi-VN")}
                </span>
            </div>
        ),
        size: 180
    },
    {
        id: "fromDateSms",
        accessorKey: "createdTime",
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
        id: "toDateSms",
        accessorKey: "createdTime",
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
