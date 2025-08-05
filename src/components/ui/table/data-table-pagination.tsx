import type { Table } from "@tanstack/react-table";
import { ChevronsLeft, ChevronsRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { ChevronLeftIcon, ChevronRightIcon } from "@radix-ui/react-icons";

interface DataTablePaginationProps<TData> extends React.ComponentProps<"div"> {
    table: Table<TData>;
    pageIndex: number;
    pageSize: number;
    pageCount: number;
    pageSizeOptions?: number[];
    totalItems?: number;
}

export function DataTablePagination<TData>({
    table,
    pageIndex,
    pageSize,
    pageCount,
    pageSizeOptions = [50, 100, 150, 200],
    className,
    totalItems,
    ...props
}: DataTablePaginationProps<TData>) {
    // Function to determine button size based on page count
    const getButtonSize = (pageCount: number) => {
        if (pageCount > 10000) return "h-8 w-8 text-sm";
        if (pageCount > 1000) return "h-8 w-8 text-sm";
        return "h-8 w-8 text-sm";
    };

    // Function to determine max visible pages based on page count
    const getMaxVisiblePages = (pageCount: number) => {
        if (pageCount > 10000) return 3;
        if (pageCount > 1000) return 4;
        return 5;
    };

    return (
        <div
            className={cn(
                "flex w-full flex-col-reverse items-center justify-between gap-4 overflow-auto p-1 sm:flex-row sm:gap-8",
                className
            )}
            {...props}
        >
            <div className='text-muted-foreground flex-1 text-sm whitespace-nowrap'>
                {table.getFilteredSelectedRowModel().rows.length > 0 ? (
                    <>
                        {table.getFilteredSelectedRowModel().rows.length} of{" "}
                        {table.getFilteredRowModel().rows.length} row(s)
                        selected.
                    </>
                ) : (
                    <>
                        {totalItems || table.getFilteredRowModel().rows.length}{" "}
                        row(s) total.
                    </>
                )}
            </div>
            <div className='flex flex-col-reverse items-center gap-4 sm:flex-row sm:gap-6 lg:gap-8'>
                <div className='flex items-center space-x-2'>
                    <p className='text-sm font-medium whitespace-nowrap'>
                        Rows per page
                    </p>
                    <Select
                        value={`${pageSize}`}
                        onValueChange={(value) => {
                            table.setPageSize(Number(value));
                        }}
                    >
                        <SelectTrigger className='h-8 w-[4.5rem] [&[data-size]]:h-8'>
                            <SelectValue placeholder={pageSize} />
                        </SelectTrigger>
                        <SelectContent side='top'>
                            {pageSizeOptions.map((pageSize) => (
                                <SelectItem
                                    key={pageSize}
                                    value={`${pageSize}`}
                                >
                                    {pageSize}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className='flex items-center justify-center text-sm font-medium'>
                    Page {pageIndex + 1} of {pageCount}
                </div>
                <div className='flex items-center space-x-2'>
                    <Button
                        aria-label='Go to first page'
                        variant='outline'
                        size='icon'
                        className='hidden size-8 lg:flex'
                        onClick={() => table.setPageIndex(0)}
                        disabled={!table.getCanPreviousPage()}
                    >
                        <ChevronsLeft />
                    </Button>
                    <Button
                        aria-label='Go to previous page'
                        variant='outline'
                        size='icon'
                        className='size-8'
                        onClick={() => table.previousPage()}
                        disabled={!table.getCanPreviousPage()}
                    >
                        <ChevronLeftIcon />
                    </Button>

                    {/* Page number buttons */}
                    {(() => {
                        const currentPage = pageIndex + 1;
                        const totalPages = pageCount;
                        const buttonSize = getButtonSize(pageCount);
                        const maxVisiblePages = getMaxVisiblePages(pageCount);

                        let startPage = Math.max(
                            1,
                            currentPage - Math.floor(maxVisiblePages / 2)
                        );
                        let endPage = Math.min(
                            totalPages,
                            startPage + maxVisiblePages - 1
                        );

                        // Adjust start page if we're near the end
                        if (endPage - startPage + 1 < maxVisiblePages) {
                            startPage = Math.max(
                                1,
                                endPage - maxVisiblePages + 1
                            );
                        }

                        const pages = [];

                        // Add first page if not visible
                        if (startPage > 1) {
                            pages.push(
                                <Button
                                    key={1}
                                    variant='outline'
                                    size='sm'
                                    className={cn(
                                        buttonSize,
                                        "min-w-[3.5rem] justify-center px-2"
                                    )}
                                    onClick={() => table.setPageIndex(0)}
                                >
                                    1
                                </Button>
                            );
                            if (startPage > 2) {
                                pages.push(
                                    <span
                                        key='ellipsis1'
                                        className='text-muted-foreground px-1 text-xs'
                                    >
                                        ...
                                    </span>
                                );
                            }
                        }

                        // Add visible page numbers
                        for (let i = startPage; i <= endPage; i++) {
                            pages.push(
                                <Button
                                    key={i}
                                    variant={
                                        i === currentPage
                                            ? "default"
                                            : "outline"
                                    }
                                    size='sm'
                                    className={cn(
                                        buttonSize,
                                        "min-w-[3.5rem] justify-center px-2"
                                    )}
                                    onClick={() => table.setPageIndex(i - 1)}
                                >
                                    {i}
                                </Button>
                            );
                        }

                        // Add last page if not visible
                        if (endPage < totalPages) {
                            if (endPage < totalPages - 1) {
                                pages.push(
                                    <span
                                        key='ellipsis2'
                                        className='text-muted-foreground px-1 text-xs'
                                    >
                                        ...
                                    </span>
                                );
                            }
                            pages.push(
                                <Button
                                    key={totalPages}
                                    variant='outline'
                                    size='sm'
                                    className={cn(
                                        buttonSize,
                                        "min-w-[3.5rem] justify-center px-2"
                                    )}
                                    onClick={() =>
                                        table.setPageIndex(totalPages - 1)
                                    }
                                >
                                    {totalPages}
                                </Button>
                            );
                        }

                        return pages;
                    })()}

                    <Button
                        aria-label='Go to next page'
                        variant='outline'
                        size='icon'
                        className='size-8'
                        onClick={() => table.nextPage()}
                        disabled={!table.getCanNextPage()}
                    >
                        <ChevronRightIcon />
                    </Button>
                    <Button
                        aria-label='Go to last page'
                        variant='outline'
                        size='icon'
                        className='hidden size-8 lg:flex'
                        onClick={() =>
                            table.setPageIndex(table.getPageCount() - 1)
                        }
                        disabled={!table.getCanNextPage()}
                    >
                        <ChevronsRight />
                    </Button>
                </div>
            </div>
        </div>
    );
}
