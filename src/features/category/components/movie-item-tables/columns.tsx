import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { TMovie } from "@/services/movie.service";
import { CheckCircle2, Eye, Star, Users, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { STATUS_OPTIONS } from "@/features/movie/tables/options";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger
} from "@/components/ui/tooltip";
import { Checkbox } from "@/components/ui/checkbox";

export const columns = (
    pageIndex: number,
    pageSize: number,
    onRowSelectionChange?: (selectedRows: TMovie[]) => void
): ColumnDef<TMovie>[] => [
    {
        id: "select",
        header: ({ table }) => (
            <Checkbox
                checked={
                    table.getIsAllPageRowsSelected() ||
                    (table.getIsSomePageRowsSelected() && "indeterminate")
                }
                onCheckedChange={(value) => {
                    table.toggleAllPageRowsSelected(!!value);
                    const selectedRows = table
                        .getFilteredSelectedRowModel()
                        .rows.map((row) => row.original);
                    onRowSelectionChange?.(selectedRows);
                }}
                aria-label='Select all'
                className='ml-2'
            />
        ),
        cell: ({ row, table }) => (
            <Checkbox
                checked={row.getIsSelected()}
                onCheckedChange={(value) => {
                    row.toggleSelected(!!value);
                    const selectedRows = table
                        .getFilteredSelectedRowModel()
                        .rows.map((r) => r.original as TMovie);
                    onRowSelectionChange?.(selectedRows);
                }}
                aria-label='Select row'
                className='ml-2'
            />
        ),
        enableSorting: false,
        enableHiding: false,
        size: 40
    },

    {
        accessorKey: "thumbnailUrl",
        header: ({ column }: any) => (
            <DataTableColumnHeader column={column} title='Thumbnail' />
        ),
        size: 80,
        cell: ({ row }) => (
            <div className='relative mx-2 h-18 w-14'>
                <Image
                    fill
                    className='rounded-lg object-cover'
                    alt={"thumbnail"}
                    src={
                        row.getValue("thumbnailUrl") ||
                        "/images/empty-image.jpg"
                    }
                />
            </div>
        ),
        enableSorting: false,
        meta: {
            label: "Thumbnail"
        }
    },
    {
        id: "name",
        accessorKey: "name",
        enableSorting: false,
        header: ({ column }: any) => (
            <div>
                <DataTableColumnHeader column={column} title='Name' />
            </div>
        ),
        cell: ({ row }) => {
            const title =
                row.original.name.find((item) => item.langCode === "en")
                    ?.title || "";

            return <p className='line-clamp-1 max-w-[200px]'>{title}</p>;
        },
        enableColumnFilter: true,
        size: 200,
        meta: {
            variant: "text",
            placeholder: "Search name",
            label: "name"
        }
    },
    {
        id: "tmbdMovieId",
        accessorKey: "tmbdMovieId",
        enableSorting: false,
        header: ({ column }: any) => (
            <div className='flex justify-center'>
                <DataTableColumnHeader column={column} title='TMDB' />
            </div>
        ),
        cell: ({ row }) => (
            <div className='text-center'>
                {row.getValue("tmbdMovieId")
                    ? row.getValue("tmbdMovieId")
                    : "-"}
            </div>
        ),
        size: 200
    },

    {
        accessorKey: "isSeries",
        header: ({ column }: any) => (
            <div className='flex justify-center'>
                <DataTableColumnHeader column={column} title='Series Type' />
            </div>
        ),
        cell: ({ row }) => {
            return (
                <div className='text-center'>
                    {row.getValue("isSeries") ? (
                        <Badge variant='outline'>Series</Badge>
                    ) : (
                        <Badge variant='outline'>Single</Badge>
                    )}
                </div>
            );
        },
        size: 80,
        meta: {
            label: "Series Type"
        },
        enableSorting: false
    },
    {
        accessorKey: "isPremium",
        header: ({ column }: any) => (
            <div className='flex justify-center'>
                <DataTableColumnHeader column={column} title='Premium' />
            </div>
        ),
        cell: ({ row }) => {
            return (
                <div className='text-center'>
                    {row.getValue("isPremium") ? (
                        <Badge variant='premium'>Yes</Badge>
                    ) : (
                        <Badge variant='default'>No</Badge>
                    )}
                </div>
            );
        },
        size: 80,
        meta: {
            label: "Premium"
        },
        enableSorting: false
    },
    // {
    //     accessorKey: "viewCount",
    //     header: ({ column }: any) => (
    //         <div className='flex justify-center'>
    //             <DataTableColumnHeader column={column} title='Views' />
    //         </div>
    //     ),
    //     cell: ({ row }) => (
    //         <p className='text-center'> {row.getValue("viewCount")}</p>
    //     ),
    //     size: 80,
    //     meta: {
    //         label: "Views Count"
    //     },
    //     enableSorting: false
    // },
    // {
    //     accessorKey: "rating",
    //     header: ({ column }: any) => (
    //         <div className='flex justify-center'>
    //             <DataTableColumnHeader column={column} title='Rating' />
    //         </div>
    //     ),
    //     cell: ({ row }) => (
    //         <div className='text-center'>{row.getValue("rating")}</div>
    //     ),
    //     size: 80,
    //     meta: {
    //         label: "Rating"
    //     },
    //     enableSorting: false
    // },
    // {
    //     accessorKey: "ratingCount",
    //     header: ({ column }: any) => (
    //         <div className='flex justify-center'>
    //             <DataTableColumnHeader column={column} title='Rating Count' />
    //         </div>
    //     ),
    //     cell: ({ row }) => (
    //         <p className='text-center'>{row.getValue("ratingCount")}</p>
    //     ),
    //     size: 80,
    //     meta: {
    //         label: "Rating Count"
    //     },
    //     enableSorting: false
    // },
    {
        accessorKey: "stats",
        header: ({ column }: any) => (
            <div className=''>
                <DataTableColumnHeader column={column} title='Statistics' />
            </div>
        ),
        cell: ({ row }) => {
            const viewCount = row.original.viewCount;
            const rating = row.original.rating;
            const ratingCount = row.original.ratingCount;
            return (
                <div className='flex flex-col gap-2 py-2'>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <div className='flex w-fit items-center gap-2 text-sm'>
                                <Eye size={16} className='text-blue-500' />
                                <span>{viewCount?.toString() || "-"}</span>
                            </div>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>Views</p>
                        </TooltipContent>
                    </Tooltip>

                    <Tooltip>
                        <TooltipTrigger asChild>
                            <div className='flex w-fit items-center gap-2 text-sm'>
                                <Star
                                    size={16}
                                    className='text-yellow-500'
                                    fill='#EAB308'
                                />
                                <span>{rating?.toString() || "-"}</span>
                            </div>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>Rating</p>
                        </TooltipContent>
                    </Tooltip>

                    <Tooltip>
                        <TooltipTrigger asChild>
                            <div className='flex w-fit items-center gap-2 text-sm'>
                                <Users size={16} className='text-green-500' />
                                <span>{ratingCount?.toString() || "-"}</span>
                            </div>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>Rating count</p>
                        </TooltipContent>
                    </Tooltip>
                </div>
            );
        },
        size: 120,
        meta: {
            label: "Statistics"
        },
        enableSorting: false
    },
    {
        id: "status",
        accessorKey: "status",
        header: ({ column }: any) => (
            <div className='flex justify-center'>
                <DataTableColumnHeader column={column} title='Status' />
            </div>
        ),
        cell: ({ row }) => {
            const isActive = row.getValue("status");
            const Icon = isActive === "published" ? CheckCircle2 : XCircle;

            return (
                <div className='text-center'>
                    <Badge
                        variant={
                            isActive === "published" ? "success" : "destructive"
                        }
                        className={cn(
                            isActive === "published"
                                ? "bg-green-500 text-white"
                                : "bg-red-500 text-white"
                        )}
                    >
                        <Icon />
                        {isActive === "published" ? "PUBLISHED" : "UNPUBLISHED"}
                    </Badge>
                </div>
            );
        },
        enableSorting: false,
        enableColumnFilter: true,
        meta: {
            label: "Status",
            variant: "select",
            options: STATUS_OPTIONS
        }
    },
    {
        accessorKey: "publishedAt",
        header: ({ column }: any) => (
            <div className='flex justify-center'>
                <DataTableColumnHeader column={column} title='Published At' />
            </div>
        ),
        cell: ({ row }) => {
            const date = row.getValue("publishedAt");
            return (
                <p className='text-center'>
                    {date
                        ? format(new Date(date as string), "dd/MM/yyyy")
                        : "-"}
                </p>
            );
        },
        size: 140,
        meta: {
            label: "Published At"
        },
        enableSorting: false
    }
];
