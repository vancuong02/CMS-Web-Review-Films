import Image from "next/image";
import { CellAction } from "./cell-action";
import { Badge } from "@/components/ui/badge";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { TMovie } from "@/services/movie.service";
import { CheckCircle2, Eye, Star, Users, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { STATUS_OPTIONS } from "./options";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger
} from "@/components/ui/tooltip";
import { ICategoryTree } from "@/types/category.type";

export const columns = (
    pageIndex: number,
    pageSize: number,
    categories: ICategoryTree[],
    fetchMovies: () => Promise<void>
): ColumnDef<TMovie>[] => [
    {
        accessorKey: "No",
        header: () => <div className='text-center'>No</div>,
        cell: ({ row }) => (
            <div className='text-center font-medium'>
                {row.index + 1 + (Number(pageIndex) - 1) * Number(pageSize)}
            </div>
        ),
        size: 50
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
        size: 200,
        enableColumnFilter: true,
        meta: {
            variant: "text",
            label: "TMDB",
            placeholder: "Search TMDB"
        }
    },
    {
        id: "categories",
        accessorKey: "categories",
        header: ({ column }: any) => (
            <div className='flex justify-center'>
                <DataTableColumnHeader column={column} title='Category' />
            </div>
        ),
        cell: ({ row }) => {
            const categories = row.original.categories || [];
            const maxDisplay = 2;

            return (
                <div className='flex flex-wrap justify-center gap-1'>
                    {categories.length > 0 ? (
                        <>
                            {categories
                                .slice(0, maxDisplay)
                                .map((category: string, index: number) => (
                                    <Badge
                                        key={index}
                                        className='border-blue-200 bg-blue-50 text-blue-700'
                                    >
                                        {category}
                                    </Badge>
                                ))}
                            {categories.length > maxDisplay && (
                                <Badge className='bg-gray-100 text-gray-700'>
                                    +{categories.length - maxDisplay}
                                </Badge>
                            )}
                        </>
                    ) : (
                        <span className='text-gray-400'>-</span>
                    )}
                </div>
            );
        },
        size: 200,
        enableColumnFilter: true,
        enableSorting: false,
        meta: {
            variant: "multiSelect",
            label: "Categories",
            options: categories.reduce(
                (
                    acc: Array<{ value: string; label: string }>,
                    category: ICategoryTree
                ) => {
                    // Thêm category cha
                    acc.push({
                        value: String(category.id),
                        label:
                            category.translations.find(
                                (t) => t.langCode === "en"
                            )?.name || category.code
                    });

                    // Thêm tất cả category con
                    if (category.list) {
                        const flattenCategories = (
                            items: ICategoryTree[]
                        ): ICategoryTree[] => {
                            return items.reduce(
                                (acc: ICategoryTree[], item) => {
                                    acc.push(item);
                                    if (item.list && item.list.length > 0) {
                                        acc.push(
                                            ...flattenCategories(item.list)
                                        );
                                    }
                                    return acc;
                                },
                                []
                            );
                        };

                        const flatChildren = flattenCategories(category.list);
                        flatChildren.forEach((child) => {
                            acc.push({
                                value: String(child.id),
                                label:
                                    child.translations.find(
                                        (t) => t.langCode === "en"
                                    )?.name || child.code
                            });
                        });
                    }

                    return acc;
                },
                []
            )
        }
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
    },
    {
        id: "actions",
        cell: ({ row }) => (
            <CellAction fetchMovies={fetchMovies} data={row.original} />
        ),
        size: 80
    }
];
