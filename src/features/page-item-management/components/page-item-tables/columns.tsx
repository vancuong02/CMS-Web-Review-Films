"use client";

import { PageItem } from "@/types/page-item.type";
import { CellAction } from "./cell-action";
import { Badge } from "@/components/ui/badge";
import { Column, ColumnDef } from "@tanstack/react-table";
import { Text, CheckCircle2, XCircle } from "lucide-react";
import { ITEM_TYPE_OPTIONS, STATUS_OPTIONS, STYLE_OPTIONS } from "./options";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { cn } from "@/lib/utils";

interface WebPageOption {
    label: string;
    value: string;
}

export const columns = (
    pageIndex: number,
    pageSize: number,
    fetchPageItems: () => Promise<void>,
    webPagesOptions: WebPageOption[] = []
): ColumnDef<PageItem>[] => [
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
        id: "name",
        accessorKey: "name",
        header: ({ column }: { column: Column<PageItem, unknown> }) => (
            <DataTableColumnHeader column={column} title='Name' />
        ),
        cell: ({ cell }) => (
            <div className='font-medium'>
                {cell.getValue<PageItem["name"]>()}
            </div>
        ),
        meta: {
            label: "Name",
            placeholder: "Filter by name...",
            variant: "text",
            icon: Text
        },
        enableColumnFilter: true,
        enableSorting: false
    },
    {
        id: "itemType",
        accessorKey: "itemType",
        header: ({ column }: { column: Column<PageItem, unknown> }) => (
            <DataTableColumnHeader column={column} title='Item Type' />
        ),
        cell: ({ cell }) => {
            const itemType = cell.getValue<PageItem["itemType"]>();
            const option = ITEM_TYPE_OPTIONS.find(
                (opt) => opt.value === itemType
            );
            return (
                <Badge variant='default'>
                    {option ? option.label : itemType}
                </Badge>
            );
        },
        meta: {
            label: "Item Type",
            variant: "select",
            options: ITEM_TYPE_OPTIONS,
            placeholder: "Search item type..."
        },
        enableColumnFilter: true,
        enableSorting: false
    },

    {
        id: "styleId",
        accessorKey: "styleId",
        header: ({ column }: { column: Column<PageItem, unknown> }) => (
            <DataTableColumnHeader column={column} title='Style' />
        ),
        cell: ({ cell }) => {
            const styleId = cell.getValue<PageItem["styleId"]>();
            const option = STYLE_OPTIONS.find((opt) => opt.value === styleId);
            return (
                <Badge variant='success'>
                    {option ? option.label : styleId}
                </Badge>
            );
        },
        // meta: {
        //     label: "Style",
        //     variant: "select",
        //     placeholder: "Search style...",
        //     options: STYLE_OPTIONS.map((opt) => ({
        //         ...opt,
        //         content: (
        //             <div className='flex items-center gap-2'>
        //                 <Image
        //                     width={100}
        //                     height={100}
        //                     src={opt.image}
        //                     alt={opt.label}
        //                     className='h-6 w-6 rounded object-cover'
        //                 />
        //                 <span>{opt.label}</span>ALOOO
        //             </div>
        //         )
        //     }))
        // },
        // enableColumnFilter: true,
        enableSorting: false
    },
    {
        id: "webPageId",
        accessorKey: "webPage.id",
        header: ({ column }: { column: Column<PageItem, unknown> }) => (
            <DataTableColumnHeader column={column} title='Web Page' />
        ),
        cell: ({ row }) => {
            const webPageId = row.original.webPages?.id;
            const webPage = webPagesOptions.find(
                (option) => option.value === webPageId?.toString()
            );
            return (
                <div className='text-left text-sm font-medium'>
                    {webPage?.label || webPageId || "-"}
                </div>
            );
        },
        // meta: {
        //     label: "Web Page",
        //     variant: "select",
        //     options: webPagesOptions,
        //     placeholder: "Search web page...",
        //     icon: Globe
        // },
        // enableColumnFilter: true,
        enableSorting: false,
        size: 120
    },
    {
        id: "Order",
        accessorKey: "order",
        header: ({ column }: { column: Column<PageItem, unknown> }) => (
            <DataTableColumnHeader column={column} title='Order' />
        ),
        cell: ({ cell }) => (
            <div className='text-left font-medium'>
                {cell.getValue<PageItem["order"]>()}
            </div>
        ),
        enableSorting: true,
        size: 80
    },
    {
        id: "Limit Number",
        accessorKey: "limitNumber",
        header: ({ column }: { column: Column<PageItem, unknown> }) => (
            <DataTableColumnHeader column={column} title='Limit' />
        ),
        cell: ({ cell }) => (
            <div className='text-left'>
                {cell.getValue<PageItem["limitNumber"]>()}
            </div>
        ),
        enableSorting: false,
        size: 80
    },
    {
        id: "isActive",
        accessorKey: "isActive",
        header: ({ column }: { column: Column<PageItem, unknown> }) => (
            <DataTableColumnHeader column={column} title='Status' />
        ),
        cell: ({ cell }) => {
            const isActive = cell.getValue<PageItem["isActive"]>();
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
        enableColumnFilter: true,
        enableSorting: false,
        meta: {
            label: "Status",
            variant: "select",
            options: STATUS_OPTIONS,
            placeholder: "Search status..."
        }
    },
    {
        id: "actions",
        cell: ({ row }) => (
            <CellAction fetchPageItems={fetchPageItems} data={row.original} />
        ),
        size: 80
    }
];
