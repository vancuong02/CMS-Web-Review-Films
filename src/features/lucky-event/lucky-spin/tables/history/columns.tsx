"use client";

import { Column, ColumnDef } from "@tanstack/react-table";
import { ILuckySpinHistory } from "@/types/lucky-spin.type";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { TYPE_HISTORY } from "./options";
export const columns = (
    pageIndex: number,
    pageSize: number
): ColumnDef<ILuckySpinHistory>[] => [
    {
        accessorKey: "No",
        header: () => <div className='text-center'>No</div>,
        cell: ({ row }) => {
            return (
                <div className='text-center font-medium'>
                    {row.index + 1 + (Number(pageIndex) - 1) * Number(pageSize)}
                </div>
            );
        },
        size: 40
    },
    {
        id: "userPhoneNumber",
        accessorKey: "userPhoneNumber",
        enableSorting: false,
        header: ({
            column
        }: {
            column: Column<ILuckySpinHistory, unknown>;
        }) => (
            <div className='flex items-center justify-center'>
                <DataTableColumnHeader column={column} title='Phone Number' />
            </div>
        ),
        cell: ({ row }) => (
            <div className='text-center'>
                {row.original?.userPhoneNumber || "-"}
            </div>
        ),
        size: 150,
        enableColumnFilter: true,
        meta: {
            label: "Phone Number",
            placeholder: "Filter by phone number",
            variant: "text"
        }
    },
    {
        id: "type",
        accessorKey: "type",
        header: ({
            column
        }: {
            column: Column<ILuckySpinHistory, unknown>;
        }) => (
            <div className='flex items-center justify-center'>
                <DataTableColumnHeader column={column} title='Type' />
            </div>
        ),
        enableSorting: false,
        // enableColumnFilter: true,
        cell: ({ row }) => {
            const type = row.original.type;
            return (
                <div className='text-center'>
                    <Badge variant='outline'>
                        {type === 1 ? "Received" : "Used"}
                    </Badge>
                </div>
            );
        },
        meta: {
            label: "Type",
            variant: "select",
            options: TYPE_HISTORY
        }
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
                <>
                    {content ? (
                        <div className='text-sm'>
                            {content.length > 100
                                ? content.slice(0, 100) + "..."
                                : content}
                        </div>
                    ) : (
                        <p className='text-center'>-</p>
                    )}
                </>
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
        }) => (
            <div className='flex items-center justify-center'>
                <DataTableColumnHeader column={column} title='Quantity' />
            </div>
        ),
        cell: ({ row }) => (
            <div className='text-center font-semibold'>
                {row.original.quantity}
            </div>
        ),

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
        }) => (
            <div className='flex items-center justify-center'>
                <DataTableColumnHeader column={column} title='Record Time' />
            </div>
        ),
        cell: ({ row }) => (
            <div className='flex items-center justify-center gap-2'>
                {row.original.recordTime
                    ? format(
                          new Date(row.original.recordTime),
                          "dd/MM/yyyy HH:mm:ss"
                      )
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
    // {
    //     id: "actions",
    //     header: ({
    //         column
    //     }: {
    //         column: Column<ILuckySpinHistory, unknown>;
    //     }) => (
    //         <div className='flex justify-center'>
    //             <DataTableColumnHeader column={column} title='Action' />
    //         </div>
    //     ),
    //     cell: ({ row }) => (
    //         <div className='text-center'>
    //             <CellAction fetchData={fetchData} data={row.original} />
    //         </div>
    //     ),
    //     meta: {
    //         label: "Actions"
    //     }
    // }
];
