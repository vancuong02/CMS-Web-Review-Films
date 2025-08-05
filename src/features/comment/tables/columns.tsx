"use client";

import { CellAction } from "./cell-action";
import { Column, ColumnDef } from "@tanstack/react-table";
import { CATEGORY_OPTIONS } from "./options";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { IComment } from "@/services/comment.service";
import { format } from "date-fns";
import { CheckCircle2, Search, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Eye } from "lucide-react";
import { cn } from "@/lib/utils";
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
                <div className='text-center font-semibold'>
                    {row.index + 1 + (Number(pageIndex) - 1) * Number(pageSize)}
                </div>
            );
        },
        size: 50
    },
    {
        id: "videoName",
        accessorKey: "video",
        enableSorting: false,
        header: ({ column }: { column: Column<IComment, unknown> }) => (
            <DataTableColumnHeader column={column} title='Video Name' />
        ),

        cell: ({ row }) => (
            <Tooltip>
                <TooltipTrigger asChild>
                    <div className='w-full cursor-pointer whitespace-normal sm:max-w-xl sm:truncate'>
                        {row.original.video.title}
                    </div>
                </TooltipTrigger>
                <TooltipContent align='start'>
                    {row.original.video.title}
                </TooltipContent>
            </Tooltip>
        ),
        meta: {
            label: "Video Name",
            placeholder: "Filter by video name...",
            variant: "text",
            icon: Search
        },
        enableColumnFilter: true,
        filterFn: (row, id, value) => {
            const videoTitle = row.original.video.title.toLowerCase();
            return videoTitle.includes(value.toLowerCase());
        },
        size: 180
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
        size: 220
    },

    {
        id: "username",
        accessorKey: "createdByAccount",
        header: ({ column }: { column: Column<IComment, unknown> }) => (
            <DataTableColumnHeader column={column} title='Commenter' />
        ),
        cell: ({ row }) => {
            return <p>{row.original.createdByAccount.username}</p>;
        },
        enableColumnFilter: true,
        meta: {
            label: "Commenter",
            placeholder: "Filter by commenter...",
            variant: "text",
            icon: Search
        },
        enableSorting: false,
        size: 100
    },
    {
        meta: {
            label: "Created Time"
        },
        accessorKey: "createdTime",
        header: ({ column }: { column: Column<IComment, unknown> }) => (
            <DataTableColumnHeader column={column} title='Created Time' />
        ),
        cell: ({ row }) => {
            return format(new Date(row.getValue("createdTime")), "dd/MM/yyyy");
        },
        enableSorting: false,
        size: 90
    },

    {
        id: "isBlocked",
        accessorKey: "isBlocked",
        enableSorting: false,
        header: ({ column }: { column: Column<IComment, unknown> }) => (
            <div className='flex justify-center'>
                <DataTableColumnHeader column={column} title='Status' />
            </div>
        ),
        cell: ({ row }) => {
            const isBlocked = row.original.isBlocked;
            return (
                <div className='flex items-center justify-center'>
                    <Badge
                        variant={!isBlocked ? "destructive" : "success"}
                        className={cn(
                            !isBlocked
                                ? "bg-green-500 text-white"
                                : "bg-red-500 text-white"
                        )}
                    >
                        {!isBlocked ? (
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
                </div>
            );
        },
        meta: {
            label: "Status",
            options: [
                { value: "true", label: "Inactive" },
                { value: "false", label: "Active" }
            ],
            placeholder: "Filter by status...",
            variant: "select",
            icon: Eye
        },
        enableColumnFilter: true,
        size: 90
    },

    {
        id: "actions",

        header: () => <div className='w-full text-center'>Actions</div>,
        cell: ({ row }) => (
            <div className='w-full text-center'>
                <CellAction fetchComments={fetchComments} data={row.original} />
            </div>
        ),
        meta: {
            label: "Actions",
            variant: "select",
            options: CATEGORY_OPTIONS,
            placeholder: "Search actions..."
        },
        size: 70
    }
];
