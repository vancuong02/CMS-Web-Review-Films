"use client";

import { Column, ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { IRate } from "@/types/rate.type";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";
import Image from "next/image";
import { IconStar } from "@tabler/icons-react";

export const columns = (
    pageIndex: number,
    pageSize: number
): ColumnDef<IRate>[] => [
    {
        accessorKey: "No",
        header: () => <div className='text-center font-semibold'>No</div>,
        cell: ({ row }) => {
            return (
                <div className='text-center font-semibold'>
                    {row.index + 1 + (Number(pageIndex) - 1) * Number(pageSize)}
                </div>
            );
        },
        size: 60
    },
    {
        id: "Video Title",
        accessorKey: "video.title",
        enableSorting: false,
        header: ({ column }: { column: Column<IRate, unknown> }) => (
            <DataTableColumnHeader column={column} title='Video Title' />
        ),
        cell: ({ row }) => {
            const video = row.original.video;
            return (
                <div className='flex min-w-0 items-center gap-3'>
                    <div className='flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100 shadow'>
                        <Image
                            src={video.thumbnailUrl}
                            alt={video.title || "Video"}
                            width={64}
                            height={64}
                            className='h-full w-full object-cover'
                            onError={(e) => {
                                e.currentTarget.src = "/placeholder-video.jpg";
                            }}
                        />
                    </div>
                    <div className='flex min-w-0 flex-col'>
                        <span className='line-clamp-2 text-sm font-medium break-words whitespace-normal'>
                            {video.title || ""}
                        </span>
                        <div className='mt-1 flex flex-wrap items-center gap-2'>
                            {video.isSeries && (
                                <Badge
                                    variant='outline'
                                    className='rounded-full border-blue-500 bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-600'
                                >
                                    Series
                                </Badge>
                            )}
                            {video.isPremium && (
                                <Badge
                                    variant='default'
                                    className='rounded-full bg-yellow-400 px-2 py-0.5 text-xs font-semibold text-yellow-900'
                                >
                                    Premium
                                </Badge>
                            )}
                        </div>
                    </div>
                </div>
            );
        },
        size: 350
    },
    {
        id: "Action",
        accessorKey: "actionType",
        enableSorting: false,
        header: ({ column }: { column: Column<IRate, unknown> }) => (
            <DataTableColumnHeader column={column} title='Action' />
        ),
        cell: ({ row }) => {
            const actionType = row.original.actionType;
            const variant =
                actionType === "RATE"
                    ? "default"
                    : actionType === "WATCH"
                      ? "default"
                      : "outline";
            return <Badge variant={variant}>{actionType}</Badge>;
        },
        size: 100
    },
    {
        id: "User Rating",
        accessorKey: "rating",
        enableSorting: false,
        header: ({ column }: { column: Column<IRate, unknown> }) => (
            <DataTableColumnHeader column={column} title='User Rating' />
        ),
        cell: ({ row }) => {
            const rating = row.original.rating;
            return (
                <div className='flex items-center space-x-1'>
                    <Star className='h-4 w-4 fill-yellow-400 text-yellow-400' />
                    <span>{rating}</span>
                </div>
            );
        },
        size: 100
    },
    {
        id: "Video Rating",
        accessorKey: "video.rating",
        enableSorting: false,
        header: ({ column }: { column: Column<IRate, unknown> }) => (
            <DataTableColumnHeader column={column} title='Video Rating' />
        ),
        cell: ({ row }) => {
            const videoRating = row.original.video.rating;
            const ratingCount = row.original.video.ratingCount;
            return (
                <div className='flex flex-col text-sm'>
                    <div className='flex items-center space-x-1'>
                        <Star className='h-4 w-4 fill-yellow-400 text-yellow-400' />
                        <span>{videoRating}</span>
                    </div>
                    <span className='text-xs text-gray-400'>
                        ({ratingCount} votes)
                    </span>
                </div>
            );
        },
        size: 120
    },
    {
        id: "Status",
        accessorKey: "isFavorite",
        enableSorting: false,
        header: ({ column }: { column: Column<IRate, unknown> }) => (
            <DataTableColumnHeader column={column} title='Status' />
        ),
        cell: ({ row }) => {
            const isFavorite = row.original.isFavorite;
            return (
                <div className='flex items-center'>
                    <Badge
                        variant={isFavorite ? "success" : "destructive"}
                        className={`gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${isFavorite ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
                    >
                        <IconStar className='h-3 w-3' />
                        {isFavorite ? "Favorite" : "Not Favorite"}
                    </Badge>
                </div>
            );
        },
        size: 120
    },

    {
        id: "Watch Duration",
        accessorKey: "watchDuration",
        enableSorting: false,
        header: ({ column }: { column: Column<IRate, unknown> }) => (
            <DataTableColumnHeader column={column} title='Watch Duration' />
        ),
        cell: ({ row }) => {
            return (
                <div className='flex flex-col text-sm'>
                    <span className=''>{row.original.watchDuration}</span>
                </div>
            );
        },
        size: 150
    },
    {
        id: "Views",
        accessorKey: "video.viewCount",
        enableSorting: false,
        header: ({ column }: { column: Column<IRate, unknown> }) => (
            <DataTableColumnHeader column={column} title='Views' />
        ),
        cell: ({ row }) => {
            const viewCount = row.original.video.viewCount;
            return <span>{viewCount.toLocaleString()}</span>;
        },
        size: 80
    },
    {
        id: "Date",
        accessorKey: "createdTime",
        enableSorting: false,
        header: ({ column }: { column: Column<IRate, unknown> }) => (
            <DataTableColumnHeader column={column} title='Date' />
        ),
        cell: ({ row }) => {
            return (
                <div className='flex items-center gap-2'>
                    <span className='font-medium'>
                        {new Date(row.original.createdTime).toLocaleString(
                            "vi-VN"
                        )}
                    </span>
                </div>
            );
        },
        size: 100
    },
    {
        id: "fromDate",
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
        id: "toDate",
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
