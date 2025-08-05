"use client";

import { Column, ColumnDef } from "@tanstack/react-table";
import { IComment } from "@/types/comments.type";
import { CellAction } from "./cell-action";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import { Eye, EyeOff, Search } from "lucide-react";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger
} from "@/components/ui/tooltip";

export const columns = (
    pageIndex: number,
    pageSize: number,
    fetchComments: () => Promise<void>
): ColumnDef<IComment>[] => [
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
        id: "videoName",
        accessorKey: "video",
        enableSorting: false,
        header: ({ column }: { column: Column<IComment, unknown> }) => (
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
        size: 100
    },
    {
        id: "content",
        accessorKey: "content",
        enableSorting: false,
        header: ({ column }: { column: Column<IComment, unknown> }) => (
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
        enableColumnFilter: true,
        meta: {
            label: "Content",
            placeholder: "Filter by content...",
            variant: "text",
            icon: Search
        },
        size: 200
    },

    {
        id: "Created Time",
        accessorKey: "createdTime",
        enableSorting: false,
        header: ({ column }: { column: Column<IComment, unknown> }) => (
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
        id: "isBlocked",
        accessorKey: "isBlocked",
        enableSorting: false,
        header: ({ column }: { column: Column<IComment, unknown> }) => (
            <DataTableColumnHeader column={column} title='Status' />
        ),
        cell: ({ row }) => {
            const isBlocked = row.original.isBlocked;
            return (
                <div className='flex items-center'>
                    <Badge
                        variant={isBlocked ? "destructive" : "success"}
                        className='flex items-center gap-1'
                    >
                        {isBlocked ? (
                            <>
                                <EyeOff className='h-3 w-3' />
                                Hidden
                            </>
                        ) : (
                            <>
                                <Eye className='h-3 w-3' />
                                Visible
                            </>
                        )}
                    </Badge>
                </div>
            );
        },
        meta: {
            label: "Status",
            options: [
                { value: "true", label: "Hidden" },
                { value: "false", label: "Visible" }
            ],
            placeholder: "Filter by status...",
            variant: "select",
            icon: Eye
        },
        enableColumnFilter: true,
        size: 120
    },
    {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
            <CellAction data={row.original} fetchComments={fetchComments} />
        ),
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
