"use client";

import { Column, ColumnDef } from "@tanstack/react-table";
import { IconClock, IconStar } from "@tabler/icons-react";
import { IFavoriteRes } from "@/types/favorite.service";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { Button } from "@/components/ui/button";
import { FavoritesDetailModal } from "./favorites-detail-modal";
import { useState } from "react";
import { Eye } from "lucide-react";
import Image from "next/image";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger
} from "@/components/ui/tooltip";

const ActionsCell = ({ data }: { data: IFavoriteRes }) => {
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    return (
        <>
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            variant='ghost'
                            size='icon'
                            onClick={() => setIsDetailOpen(true)}
                        >
                            <Eye className='h-4 w-4' />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>View Details</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
            <FavoritesDetailModal
                isOpen={isDetailOpen}
                onClose={() => setIsDetailOpen(false)}
                data={data}
            />
        </>
    );
};

export const columns = (
    pageIndex: number,
    pageSize: number
): ColumnDef<IFavoriteRes>[] => [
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
        id: "Thumbnail",
        accessorKey: "video",
        enableSorting: false,
        header: ({ column }: { column: Column<IFavoriteRes, unknown> }) => (
            <DataTableColumnHeader column={column} title='Thumbnail' />
        ),
        cell: ({ row }) => (
            <div className='relative h-16 w-28 overflow-hidden rounded-md'>
                {row.original.video.thumbnailUrl ? (
                    <Image
                        src={row.original.video.thumbnailUrl}
                        alt={row.original.video.title}
                        fill
                        className='object-contain'
                    />
                ) : (
                    <div className='flex h-full w-full items-center justify-center bg-gray-100'>
                        <IconStar className='h-6 w-6 text-gray-400' />
                    </div>
                )}
            </div>
        ),
        size: 120
    },
    {
        id: "videoName",
        accessorKey: "video",
        enableSorting: false,
        header: ({ column }: { column: Column<IFavoriteRes, unknown> }) => (
            <DataTableColumnHeader column={column} title='Video' />
        ),
        cell: ({ row }) => <div>{row.original.video.title}</div>,
        meta: {
            label: "Video",
            placeholder: "Filter by video name...",
            variant: "text"
        },
        enableColumnFilter: true,
        filterFn: (row, id, value) => {
            const videoTitle = row.original.video.title.toLowerCase();
            return videoTitle.includes(value.toLowerCase());
        },
        size: 200
    },
    {
        id: "Watch Duration",
        accessorKey: "watchDuration",
        enableSorting: false,
        header: ({ column }: { column: Column<IFavoriteRes, unknown> }) => (
            <DataTableColumnHeader column={column} title='Watch Duration' />
        ),
        cell: ({ row }) => {
            const duration = row.original.watchDuration;
            return (
                <div className='flex items-center gap-2'>
                    <IconClock className='h-4 w-4' />
                    <span>
                        {Math.floor(duration / 60)}m {duration % 60}s
                    </span>
                </div>
            );
        },
        size: 120
    },
    {
        id: "Created Time",
        accessorKey: "createdTime",
        enableSorting: false,
        header: ({ column }: { column: Column<IFavoriteRes, unknown> }) => (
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
        id: "actions",
        header: "Actions",
        cell: ({ row }) => <ActionsCell data={row.original} />,
        enableSorting: false,
        size: 80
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
