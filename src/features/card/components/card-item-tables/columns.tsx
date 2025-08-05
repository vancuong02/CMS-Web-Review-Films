"use client";

import { CellAction } from "./cell-actions";
import { Column, ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import { XCircle, CheckCircle2, Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import { ICardRes, ICardSpendRes } from "@/types/card.type";
import { DenominationOption } from "../../pages/list-card";

const STATUS_OPTIONS = [
    { value: 1, label: "Active" },
    { value: 2, label: "Lock" }
];

const UNUSED_STATUS_OPTIONS = [
    { value: 1, label: "Active" },
    { value: 2, label: "Lock" }
];

export const columnsUnused = (
    pageIndex: number,
    pageSize: number,
    denominationOptions: DenominationOption[],
    fetchData: () => Promise<void>,
    activeTab?: string
): ColumnDef<ICardRes>[] => [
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
        id: "cardNumber",
        accessorKey: "cardNumber",
        enableSorting: false,
        header: ({ column }: { column: Column<ICardRes, unknown> }) => (
            <DataTableColumnHeader column={column} title='Card Number' />
        ),
        cell: ({ row }) => {
            return (
                <div className='text-left'>
                    {row.original.cardNumber || "-"}
                </div>
            );
        },
        meta: {
            label: "Card Number",
            variant: "text",
            placeholder: "Filter by card number..."
        },
        enableColumnFilter: true,
        size: 200
    },

    {
        id: "cardSerial",
        accessorKey: "cardSerial",
        enableSorting: false,
        header: ({ column }: { column: Column<ICardRes, unknown> }) => (
            <DataTableColumnHeader column={column} title='Card Serial' />
        ),
        cell: ({ row }) => {
            return (
                <div className='text-left'>
                    {row.original.cardSerial || "-"}
                </div>
            );
        },
        meta: {
            label: "Card Serial",
            variant: "text",
            placeholder: "Filter by card serial..."
        },
        enableColumnFilter: true,
        size: 120
    },
    {
        id: "denominationId",
        accessorKey: "cardDenominationId",
        enableSorting: false,
        header: ({ column }: { column: Column<ICardRes, unknown> }) => (
            <DataTableColumnHeader
                column={column}
                title='Card Denomination Code'
            />
        ),
        cell: ({ row }) => {
            return (
                <div className='text-left'>
                    {row.original.cardDenomination?.code || "-"}
                </div>
            );
        },
        meta: {
            label: "Denomination",
            variant: "select",
            options: denominationOptions,
            placeholder: "Search denomination...",
            icon: Globe
        },
        enableColumnFilter: true,
        size: 120
    },

    {
        id: "Created By",
        enableSorting: false,
        accessorKey: "createBy",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title='Created By' />
        ),
        cell: ({ row }) => (
            <div className='flex items-center gap-2'>
                <span className='font-medium'>
                    {row.original.createBy === "-1"
                        ? ""
                        : row.original.createBy}
                </span>
            </div>
        ),
        size: 180
    },
    {
        id: "Created Time",
        accessorKey: "createTime",
        enableSorting: false,
        header: ({ column }: { column: Column<ICardRes, unknown> }) => (
            <DataTableColumnHeader column={column} title='Created Time' />
        ),
        cell: ({ row }) => {
            return (
                <div className='text-left'>
                    {row.original.createTime
                        ? new Date(row.original.createTime).toLocaleString(
                              "vi-VN"
                          )
                        : "-"}
                </div>
            );
        },
        size: 180
    },
    {
        id: "status",
        accessorKey: "status",
        header: ({ column }: { column: Column<ICardRes, unknown> }) => (
            <DataTableColumnHeader column={column} title='Status' />
        ),
        cell: ({ cell }) => {
            const status = cell.getValue<number>();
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
                    {status === 1 ? "ACTIVE" : status === 2 ? "LOCK" : "SOLD"}
                </Badge>
            );
        },
        enableColumnFilter: activeTab === "unused",
        enableSorting: false,
        meta: {
            label: "Status",
            variant: "select",
            options:
                activeTab === "unused"
                    ? UNUSED_STATUS_OPTIONS.map((option) => ({
                          value: option.value.toString(),
                          label: option.label
                      }))
                    : STATUS_OPTIONS.map((option) => ({
                          value: option.value.toString(),
                          label: option.label
                      })),
            placeholder: "Search status..."
        }
    },
    {
        id: "actions",
        header: () => <div className='w-full text-center'>Actions</div>,
        cell: ({ row }) => (
            <div className='w-full text-center'>
                <CellAction data={row.original} fetchCards={fetchData} />
            </div>
        ),
        enableSorting: false,
        size: 80
    }
];

export const columnsUsed = (
    pageIndex: number,
    pageSize: number
): ColumnDef<ICardSpendRes>[] => [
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
        id: "cardNumber",
        accessorKey: "cardNumber",
        enableSorting: false,
        header: ({ column }: { column: Column<ICardSpendRes, unknown> }) => (
            <DataTableColumnHeader column={column} title='Card Number' />
        ),
        cell: ({ row }) => {
            return (
                <div className='text-left'>
                    {row.original.cardNumber || "-"}
                </div>
            );
        },
        meta: {
            label: "Card Number",
            variant: "text",
            placeholder: "Filter by card number..."
        },
        enableColumnFilter: true,
        size: 200
    },

    {
        id: "phoneNumber",
        accessorKey: "phoneNumber",
        enableSorting: false,
        header: ({ column }: { column: Column<ICardSpendRes, unknown> }) => (
            <DataTableColumnHeader column={column} title='Phone Number' />
        ),
        cell: ({ row }) => {
            return (
                <div className='text-left'>
                    {row.original.phoneNumber || "-"}
                </div>
            );
        },
        meta: {
            label: "Phone Number",
            variant: "text",
            placeholder: "Filter by phone number..."
        },
        enableColumnFilter: true,
        size: 150
    },

    {
        id: "Amount",
        accessorKey: "amount",
        enableSorting: false,
        header: ({ column }: { column: Column<ICardSpendRes, unknown> }) => (
            <DataTableColumnHeader column={column} title='Amount' />
        ),
        cell: ({ row }) => {
            return (
                <div className='text-left font-medium'>
                    {row.original.amount
                        ? row.original.amount.toLocaleString("vi-VN")
                        : 0}
                </div>
            );
        },
        size: 120
    },

    {
        id: "Used Time",
        accessorKey: "time",
        enableSorting: false,
        header: ({ column }: { column: Column<ICardSpendRes, unknown> }) => (
            <DataTableColumnHeader column={column} title='Used Time' />
        ),
        cell: ({ row }) => {
            return (
                <div className='text-left'>
                    {row.original.time
                        ? new Date(row.original.time).toLocaleString("vi-VN")
                        : "-"}
                </div>
            );
        },
        size: 180
    }
];
