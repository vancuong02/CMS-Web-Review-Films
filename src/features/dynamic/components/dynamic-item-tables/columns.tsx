"use client";

import { Column, ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import Image from "next/image";
import { IDynamic } from "@/types/dynamic.type";
import { CellAction } from "./cell-action";

export const dynamicColumns = (
    pageIndex: number,
    pageSize: number,
    fetchData: () => Promise<void>
): ColumnDef<IDynamic>[] => [
    {
        id: "No",
        accessorKey: "No",
        header: () => <div className='text-center'>No</div>,
        cell: ({ row }) => {
            return (
                <div className='text-center font-semibold'>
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
        header: ({ column }: { column: Column<IDynamic, unknown> }) => (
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
        id: "Background Image",
        accessorKey: "backgroundImage",
        enableSorting: false,
        header: ({ column }: { column: Column<IDynamic, unknown> }) => (
            <DataTableColumnHeader column={column} title='Background Image' />
        ),
        cell: ({ row }) => (
            <div className='relative h-10 w-20'>
                <Image
                    src={row.original.backgroundImage}
                    alt={row.original.name}
                    fill
                    className='rounded-md object-cover'
                />
            </div>
        ),
        size: 120
    },
    {
        id: "Redirect Link",
        accessorKey: "redirectLink",
        enableSorting: false,
        header: ({ column }: { column: Column<IDynamic, unknown> }) => (
            <DataTableColumnHeader column={column} title='Redirect Link' />
        ),
        cell: ({ row }) => (
            <div className='max-w-[200px] truncate'>
                {row.original.redirectLink}
            </div>
        ),
        size: 200
    },
    {
        id: "Order",
        accessorKey: "order",
        enableSorting: false,
        header: ({ column }: { column: Column<IDynamic, unknown> }) => (
            <DataTableColumnHeader column={column} title='Order' />
        ),
        cell: ({ row }) => <div>{row.original.order || "-"}</div>,
        size: 80
    },

    {
        id: "actions",
        header: () => <div className='w-full text-center'>Actions</div>,
        cell: ({ row }) => (
            <div className='w-full text-center'>
                <CellAction data={row.original} fetchDynamic={fetchData} />
            </div>
        ),
        enableSorting: false,
        size: 80
    }
];
