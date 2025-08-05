"use client";

import { ICustomer } from "@/types/customer.type";
import { CellAction } from "./cell-action";
import { Badge } from "@/components/ui/badge";
import { Column, ColumnDef } from "@tanstack/react-table";
import {
    Text,
    Phone,
    User,
    Crown,
    Star,
    XCircle,
    CheckCircle2
} from "lucide-react";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import Image from "next/image";
import { cn } from "@/lib/utils";

export const columns = (
    pageIndex: number,
    pageSize: number,
    fetchData: () => Promise<void>
): ColumnDef<ICustomer>[] => [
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
        size: 60
    },
    {
        id: "username",
        accessorKey: "username",
        header: ({ column }: { column: Column<ICustomer, unknown> }) => (
            <DataTableColumnHeader column={column} title='Customer' />
        ),
        cell: ({ row }) => {
            const customer = row.original;
            return (
                <div className='flex items-center gap-3'>
                    {customer.avatar ? (
                        <Image
                            src={customer.avatar}
                            alt={customer.username}
                            width={40}
                            height={40}
                            className='h-10 w-10 rounded-full object-cover'
                        />
                    ) : (
                        <div className='flex h-10 w-10 items-center justify-center rounded-full bg-gray-200 text-gray-600'>
                            <User className='h-5 w-5' />
                        </div>
                    )}
                    <div className='space-y-1'>
                        <div className='font-medium'>{customer.username}</div>
                        <div className='flex items-center gap-1 text-sm text-gray-500'>
                            <Phone className='h-3 w-3' />
                            <span>{customer.phoneNumber}</span>
                        </div>
                    </div>
                </div>
            );
        },
        meta: {
            label: "Username",
            placeholder: "Filter by username...",
            variant: "text",
            icon: Text
        },
        enableColumnFilter: true,
        enableSorting: false,
        size: 250
    },
    {
        id: "isVip",
        enableSorting: false,
        accessorKey: "isVip",
        header: ({ column }: { column: Column<ICustomer, unknown> }) => (
            <DataTableColumnHeader column={column} title='VIP' />
        ),
        cell: ({ row }) => {
            const isVip = row.original.isVip === 1;
            return (
                <div className='flex items-center'>
                    <Badge
                        variant={isVip ? "success" : "default"}
                        className='flex items-center gap-1'
                    >
                        <Crown
                            className={cn(
                                "h-3 w-3",
                                isVip ? "text-yellow-500" : "text-gray-400"
                            )}
                        />
                        {isVip ? <>VIP</> : <>Normal</>}
                    </Badge>
                </div>
            );
        },
        enableColumnFilter: true,
        meta: {
            label: "VIP",
            variant: "select",
            options: [
                { label: "VIP", value: "1" },
                { label: "Normal", value: "0" }
            ],
            placeholder: "Search VIP..."
        },

        size: 160
    },
    {
        id: "VIP Expired",
        enableSorting: false,
        accessorKey: "vipExpiredAt",
        header: ({ column }: { column: Column<ICustomer, unknown> }) => (
            <DataTableColumnHeader column={column} title='VIP Expired' />
        ),
        cell: ({ row }) => (
            <div className='flex items-center gap-2'>
                <span className='font-medium'>
                    {row.original.vipExpiredAt
                        ? new Date(row.original.vipExpiredAt).toLocaleString(
                              "vi-VN"
                          )
                        : "-"}
                </span>
            </div>
        ),
        size: 180
    },
    {
        id: "Package",
        accessorKey: "packageCode",
        enableSorting: false,
        header: ({ column }: { column: Column<ICustomer, unknown> }) => (
            <DataTableColumnHeader column={column} title='Package' />
        ),
        cell: ({ row }) => (
            <div className='flex items-center gap-2'>
                <span className='font-medium'>
                    {row.original.packageCode || "-"}
                </span>
            </div>
        ),
        size: 120
    },
    {
        id: "Amount",
        accessorKey: "packageAmount",
        enableSorting: false,
        header: ({ column }: { column: Column<ICustomer, unknown> }) => (
            <DataTableColumnHeader column={column} title='Amount' />
        ),
        cell: ({ row }) => (
            <div className='flex items-center justify-start'>
                <Badge variant='outline' className='font-medium'>
                    {row.original.packageAmount || "0"}
                </Badge>
            </div>
        ),
        size: 100
    },
    {
        id: "Register Time",
        accessorKey: "registerTime",
        enableSorting: false,
        header: ({ column }: { column: Column<ICustomer, unknown> }) => (
            <DataTableColumnHeader column={column} title='Register Time' />
        ),
        cell: ({ row }) => (
            <div className='flex items-center gap-2'>
                <span className='font-medium'>
                    {row.original.registerTime
                        ? new Date(row.original.registerTime).toLocaleString(
                              "vi-VN"
                          )
                        : "-"}
                </span>
            </div>
        ),
        size: 180
    },
    {
        id: "Renew Time",
        accessorKey: "renewTime",
        enableSorting: false,
        header: ({ column }: { column: Column<ICustomer, unknown> }) => (
            <DataTableColumnHeader column={column} title='Renew Time' />
        ),
        cell: ({ row }) => (
            <div className='flex items-center gap-2'>
                <span className='font-medium'>
                    {row.original.renewTime
                        ? new Date(row.original.renewTime).toLocaleString(
                              "vi-VN"
                          )
                        : "-"}
                </span>
            </div>
        ),
        size: 180
    },
    {
        id: "Unregister Time",
        enableSorting: false,
        accessorKey: "unregisterTime",
        header: ({ column }: { column: Column<ICustomer, unknown> }) => (
            <DataTableColumnHeader column={column} title='Unregister Time' />
        ),
        cell: ({ row }) => (
            <div className='flex items-center gap-2'>
                <span className='font-medium'>
                    {row.original.unregisterTime
                        ? new Date(row.original.unregisterTime).toLocaleString(
                              "vi-VN"
                          )
                        : "-"}
                </span>
            </div>
        ),
        size: 180
    },
    {
        id: "Rating",
        accessorKey: "isRating",
        enableSorting: false,
        header: ({ column }: { column: Column<ICustomer, unknown> }) => (
            <DataTableColumnHeader column={column} title='Rating' />
        ),
        cell: ({ row }) => {
            const isRated = row.original.isRating === 1;
            return (
                <div className='flex items-center'>
                    <Badge
                        variant={isRated ? "success" : "warning"}
                        className='flex items-center gap-1'
                    >
                        <Star
                            className={cn(
                                "h-3 w-3",
                                isRated ? "text-yellow-500" : "text-gray-400"
                            )}
                        />
                        {isRated ? "Rated" : "Not Rated"}
                    </Badge>
                </div>
            );
        },

        size: 120
    },
    {
        id: "Spin Count",
        enableSorting: false,
        accessorKey: "spinCount",
        header: ({ column }: { column: Column<ICustomer, unknown> }) => (
            <DataTableColumnHeader column={column} title='Spin Count' />
        ),
        cell: ({ row }) => (
            <div className='font-medium'>{row.original.spinCount || 0}</div>
        ),
        size: 100
    },
    {
        id: "Last Login",
        enableSorting: false,
        accessorKey: "lastLoginTime",
        header: ({ column }: { column: Column<ICustomer, unknown> }) => (
            <DataTableColumnHeader column={column} title='Last Login' />
        ),
        cell: ({ row }) => (
            <div className='flex items-center gap-2'>
                <span className='font-medium'>
                    {row.original.lastLoginTime
                        ? new Date(row.original.lastLoginTime).toLocaleString(
                              "vi-VN"
                          )
                        : "-"}
                </span>
            </div>
        ),
        size: 180
    },
    {
        id: "status",
        enableSorting: false,
        accessorKey: "accountStatus",
        header: ({ column }: { column: Column<ICustomer, unknown> }) => (
            <DataTableColumnHeader column={column} title='Status' />
        ),
        cell: ({ row }) => (
            <Badge
                variant={
                    row.original.status === "ACTIVE" ? "success" : "destructive"
                }
                className={cn(
                    row.original.status === "ACTIVE"
                        ? "bg-green-500 text-white"
                        : "bg-red-500 text-white"
                )}
            >
                {row.original.status === "ACTIVE" ? (
                    <>
                        <CheckCircle2 className='h-3 w-3' />
                        ACTIVE
                    </>
                ) : (
                    <>
                        <XCircle className='h-3 w-3' />
                        INACTIVE
                    </>
                )}
            </Badge>
        ),

        enableColumnFilter: true,
        meta: {
            label: "Status",
            variant: "select",
            options: [
                { label: "ACTIVE", value: "ACTIVE" },
                { label: "INACTIVE", value: "INACTIVE" }
            ],
            placeholder: "Search status..."
        },
        size: 120
    },
    {
        accessorKey: "Actions",
        cell: ({ row }) => (
            <CellAction fetchData={fetchData} data={row.original} />
        ),
        size: 80
    }
];
