"use client";

import { CellAction } from "./cell-action";
import { Badge } from "@/components/ui/badge";
import { Column, ColumnDef } from "@tanstack/react-table";
import { CheckCircle2, Lock, XCircle } from "lucide-react";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { cn } from "@/lib/utils";
import { IPageRes } from "@/services/page.service";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger
} from "@/components/ui/tooltip";
import { TreeNode } from "@/components/ui/tree-select";

export const columns = (
    pageIndex: number,
    pageSize: number,
    categories: TreeNode[],
    fetchWebPages: () => Promise<void>
): ColumnDef<IPageRes>[] => [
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
        meta: {
            label: "Name"
        },
        accessorKey: "name",
        header: ({ column }: { column: Column<IPageRes, unknown> }) => (
            <DataTableColumnHeader column={column} title='Name' />
        ),
        cell: ({ row }) => {
            const name =
                row.original.webPageTranslation.find(
                    (item) => item.langCode === "en"
                )?.name || "-";
            return (
                <div className='flex items-center gap-2 font-medium'>
                    {name}
                    {row.original.isDefaultPage && (
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger>
                                    <Lock className='h-3 w-3 text-gray-500' />
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>Default page cannot be deleted</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    )}
                </div>
            );
        },
        enableSorting: false
    },
    {
        meta: {
            label: "Slug"
        },
        accessorKey: "slug",
        header: ({ column }: { column: Column<IPageRes, unknown> }) => (
            <DataTableColumnHeader column={column} title='Slug' />
        ),
        cell: ({ cell }) => (
            <div className='font-medium'>
                {cell.getValue<IPageRes["slug"]>()}
            </div>
        ),
        enableSorting: false
    },
    {
        meta: {
            label: "Order"
        },
        accessorKey: "order",
        header: ({ column }: { column: Column<IPageRes, unknown> }) => (
            <DataTableColumnHeader column={column} title='Order' />
        ),
        cell: ({ cell }) => (
            <div className='font-medium'>
                {cell.getValue<IPageRes["order"]>()}
            </div>
        ),
        enableSorting: false
    },
    {
        meta: {
            label: "Status"
        },
        id: "isActive",
        accessorKey: "isActive",
        header: ({ column }: { column: Column<IPageRes, unknown> }) => (
            <DataTableColumnHeader column={column} title='Status' />
        ),
        cell: ({ cell }) => {
            const isActive = cell.getValue<IPageRes["isActive"]>();
            const Icon = isActive === 1 ? CheckCircle2 : XCircle;

            return (
                <Badge
                    variant={isActive === 1 ? "success" : "destructive"}
                    className={cn(
                        isActive === 1
                            ? "bg-green-500 text-white"
                            : "bg-red-500 text-white"
                    )}
                >
                    <Icon />
                    {isActive === 1 ? "ACTIVE" : "INACTIVE"}
                </Badge>
            );
        },
        enableSorting: false
    },
    {
        meta: {
            label: "Show on Menu"
        },
        id: "displayOnMenu",
        accessorKey: "displayOnMenu",
        header: ({ column }: { column: Column<IPageRes, unknown> }) => (
            <DataTableColumnHeader column={column} title='Show on Menu' />
        ),
        cell: ({ cell }) => {
            const isActive = cell.getValue<IPageRes["displayOnMenu"]>();
            const Icon = isActive ? CheckCircle2 : XCircle;

            return (
                <Badge
                    variant={isActive ? "success" : "destructive"}
                    className={cn(
                        isActive
                            ? "bg-green-500 text-white"
                            : "bg-red-500 text-white"
                    )}
                >
                    <Icon />
                    {isActive ? "ACTIVE" : "INACTIVE"}
                </Badge>
            );
        },
        enableSorting: false
    },
    {
        id: "actions",
        header: () => <div>Actions</div>,
        cell: ({ row }) => (
            <CellAction
                fetchWebPages={fetchWebPages}
                data={row.original}
                categories={categories}
            />
        ),
        size: 80
    }
];
