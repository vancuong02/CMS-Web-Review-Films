"use client";

import { CellAction } from "./cell-action";
import { Column, ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import Image from "next/image";
import { IPopup } from "@/types/popup.type";
import { Badge } from "@/components/ui/badge";
import { XCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { STATUS_OPTIONS } from "./options";
import { WebPageOption } from "@/services/popup.service";
import { format } from "date-fns";

export const columns = (
    pageIndex: number,
    pageSize: number,
    webPagesOptions: WebPageOption[],
    fetchData: () => Promise<void>
): ColumnDef<IPopup>[] => [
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
        id: "webPageId",
        accessorKey: "webPageIds",
        header: ({ column }: { column: Column<IPopup, unknown> }) => (
            <DataTableColumnHeader column={column} title='Web Page' />
        ),
        cell: ({ row }) => {
            const webPageId = row.original.webPageId;
            if (!webPageId)
                return <div className='text-left text-sm font-medium'>-</div>;

            const webPageNames = webPageId
                .map((webPage: any) => webPage.name)
                .join(", ");
            return (
                <div className='text-left text-sm font-medium'>
                    {webPageNames || "-"}
                </div>
            );
        },
        meta: {
            label: "Web Page",
            variant: "multiSelect",
            options: webPagesOptions,
            placeholder: "Search web page..."
        },
        enableColumnFilter: true,
        enableSorting: false
    },

    {
        id: "Content",
        accessorKey: "content",
        enableSorting: false,
        header: ({ column }: { column: Column<IPopup, unknown> }) => (
            <DataTableColumnHeader column={column} title='Content' />
        ),
        cell: ({ row }) => {
            const translation = row.original.translations?.find(
                (t) => t.languageCode === "en"
            );
            if (!translation)
                return <span className='text-gray-400 italic'>No content</span>;
            return (
                <div
                    className='max-w-[300px] truncate'
                    title={translation.content}
                >
                    {translation.content}
                </div>
            );
        },
        size: 300
    },
    {
        id: "Background Image",
        accessorKey: "backgroundImage",
        enableSorting: false,
        header: ({ column }: { column: Column<IPopup, unknown> }) => (
            <DataTableColumnHeader column={column} title='Background Image' />
        ),
        cell: ({ row }) => {
            const translation = row.original.translations?.find(
                (t) => t.languageCode === "en"
            );
            if (!translation)
                return <span className='text-gray-400 italic'>No image</span>;
            return (
                <div className='relative h-16 w-36'>
                    <Image
                        src={
                            translation.backgroundImage ||
                            "/images/empty-image.jpg"
                        }
                        alt={translation.content}
                        fill
                        className='rounded-md object-cover'
                    />
                </div>
            );
        },
        size: 150
    },

    {
        id: "Redirect Link",
        accessorKey: "redirectLink",
        enableSorting: false,
        header: ({ column }: { column: Column<IPopup, unknown> }) => (
            <div className='flex justify-center'>
                {" "}
                <DataTableColumnHeader column={column} title='Redirect Link' />
            </div>
        ),
        cell: ({ row }) => {
            return (
                <div className='text-center'>{row.original.redirectLink}</div>
            );
        },
        size: 120
    },

    {
        id: "Start Date",
        accessorKey: "startDate",
        enableSorting: false,
        header: ({ column }: { column: Column<IPopup, unknown> }) => (
            <DataTableColumnHeader column={column} title='Start Date' />
        ),
        cell: ({ row }) => {
            return format(new Date(row.original.startDate), "dd/MM/yyyy");
        },
        size: 120
    },
    {
        id: "End Date",
        accessorKey: "endDate",
        enableSorting: false,
        header: ({ column }: { column: Column<IPopup, unknown> }) => (
            <DataTableColumnHeader column={column} title='End Date' />
        ),
        cell: ({ row }) => {
            return format(new Date(row.original.endDate), "dd/MM/yyyy");
        },
        size: 120
    },

    {
        id: "isActive",
        accessorKey: "isActive",
        header: ({ column }: { column: Column<IPopup, unknown> }) => (
            <DataTableColumnHeader column={column} title='Status' />
        ),
        cell: ({ cell }) => {
            const isActive = cell.getValue<boolean>();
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
        enableColumnFilter: true,
        enableSorting: false,
        meta: {
            label: "Status",
            variant: "select",
            options: STATUS_OPTIONS.map((option) => ({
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
                <CellAction data={row.original} fetchPopups={fetchData} />
            </div>
        ),
        enableSorting: false,
        size: 80
    }
];
