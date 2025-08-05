"use client";

import Image from "next/image";
import { CellAction } from "./cell-action";
import { Column, ColumnDef } from "@tanstack/react-table";
import { CATEGORY_OPTIONS, STATUS_OPTIONS } from "./options";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { IBannerRes } from "@/services/banner.service";
import { WebPageOption } from "./banner-list";
import { CheckCircle2, Globe, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

export const columns = (
    pageIndex: number,
    pageSize: number,
    webPagesOptions: WebPageOption[],
    fetchBanners: () => Promise<void>
): ColumnDef<IBannerRes>[] => [
    {
        accessorKey: "No",
        header: ({ column }: { column: Column<IBannerRes, unknown> }) => (
            <div className='flex justify-center'>
                <DataTableColumnHeader column={column} title='No' />
            </div>
        ),
        cell: ({ row }) => {
            return (
                <div className='text-center'>
                    {row.index + 1 + Number(pageIndex - 1) * Number(pageSize)}
                </div>
            );
        },
        size: 40,
        enableSorting: false
    },
    {
        meta: {
            label: "Image"
        },
        accessorKey: "imageUrl",
        header: ({ column }: { column: Column<IBannerRes, unknown> }) => (
            <DataTableColumnHeader column={column} title='Image' />
        ),
        enableSorting: false,
        size: 70,
        cell: ({ row }) => {
            return (
                <div className='relative h-16 w-24'>
                    <Image
                        width={400}
                        height={200}
                        className='h-full w-full rounded'
                        alt={row.getValue("imageUrl") || "avatar"}
                        src={
                            row.getValue("imageUrl") ||
                            "/images/empty-image.jpg"
                        }
                    />
                </div>
            );
        }
    },
    {
        meta: {
            label: "Redirect Url"
        },
        accessorKey: "redirectUrl",
        header: ({ column }: { column: Column<IBannerRes, unknown> }) => (
            <DataTableColumnHeader column={column} title='Redirect Url' />
        ),
        cell: ({ row }) => {
            return (
                <div className='line-clamp-1 text-sm'>
                    {row.getValue("redirectUrl") || "-"}
                </div>
            );
        },
        size: 70,
        enableSorting: false
    },
    // {
    //     meta: {
    //         label: "Position"
    //     },
    //     accessorKey: "position",
    //     header: ({ column }: { column: Column<IBannerRes, unknown> }) => (
    //         <div className='flex justify-center'>
    //             <DataTableColumnHeader column={column} title='Position' />
    //         </div>
    //     ),
    //     cell: ({ row }) => {
    //         return (
    //             <div className='text-center'>{row.getValue("position")}</div>
    //         );
    //     },
    //     enableSorting: false
    // },
    {
        meta: {
            label: "Order"
        },
        accessorKey: "order",
        header: ({ column }: { column: Column<IBannerRes, unknown> }) => (
            <div className='flex justify-center'>
                <DataTableColumnHeader column={column} title='Order' />
            </div>
        ),
        cell: ({ row }) => {
            return <div className='text-center'>{row.getValue("order")}</div>;
        },
        enableSorting: false
    },
    {
        id: "webPageId",
        accessorKey: "webPageId",
        header: ({ column }: { column: Column<IBannerRes, unknown> }) => (
            <DataTableColumnHeader column={column} title='Web Page' />
        ),
        cell: ({ row }) => {
            const webPageName = row.original?.webPageId?.name;

            return (
                <div className='text-sm font-medium'>{webPageName || ""}</div>
            );
        },
        meta: {
            label: "Web Page",
            variant: "multiSelect",
            options: webPagesOptions,
            placeholder: "Search web page...",
            icon: Globe
        },
        enableColumnFilter: true,
        enableSorting: false
    },

    {
        meta: {
            label: "Start Date"
        },
        accessorKey: "startDate",
        header: ({ column }: { column: Column<IBannerRes, unknown> }) => (
            <div className='justify-left flex'>
                <DataTableColumnHeader column={column} title='Start Date' />
            </div>
        ),
        cell: ({ row }) => {
            const time = row.getValue("startDate");
            return (
                <div className='text-left'>
                    {time ? format(Number(time), "dd/MM/yyyy") : "-"}
                </div>
            );
        },
        enableSorting: false
    },
    {
        meta: {
            label: "End Date"
        },
        accessorKey: "endDate",
        header: ({ column }: { column: Column<IBannerRes, unknown> }) => (
            <div className='justify-left flex'>
                <DataTableColumnHeader column={column} title='End Date' />
            </div>
        ),
        cell: ({ row }) => {
            const time = row.getValue("endDate");
            return (
                <div className='text-left'>
                    {time ? format(Number(time), "dd/MM/yyyy") : "-"}
                </div>
            );
        },
        enableSorting: false
    },
    {
        meta: {
            label: "Status",
            options: STATUS_OPTIONS,
            placeholder: "Search status...",
            icon: Globe,
            variant: "select"
        },
        id: "isActive",
        accessorKey: "isActive",
        header: ({ column }: { column: Column<IBannerRes, unknown> }) => (
            <div className='flex justify-center'>
                <DataTableColumnHeader column={column} title='Status' />
            </div>
        ),
        cell: ({ cell }) => {
            const isActive = cell.getValue<IBannerRes["isActive"]>();
            const Icon = isActive ? CheckCircle2 : XCircle;

            return (
                <div className='text-center'>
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
                </div>
            );
        },
        enableColumnFilter: true,
        enableSorting: false
    },
    {
        id: "actions",
        header: ({ column }: { column: Column<IBannerRes, unknown> }) => (
            <div className='flex justify-center'>
                {" "}
                <DataTableColumnHeader column={column} title='Action' />
            </div>
        ),
        cell: ({ row }) => (
            <div className='text-center'>
                <CellAction fetchBanners={fetchBanners} data={row.original} />
            </div>
        ),
        meta: {
            label: "Actions",
            variant: "select",
            options: CATEGORY_OPTIONS,
            placeholder: "Search actions..."
        }
    }
];
