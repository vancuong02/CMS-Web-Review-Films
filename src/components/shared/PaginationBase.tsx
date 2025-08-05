import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import {
    ChevronLeftIcon,
    ChevronRightIcon,
    ChevronsLeft,
    ChevronsRight
} from "lucide-react";

interface PaginationProps {
    totalItems: number;
    pagination: {
        pageIndex: number;
        pageSize: number;
    };
    setPagination: (value: { pageIndex: number; pageSize: number }) => void;
}

export function PaginationBase({
    totalItems,
    pagination,
    setPagination
}: PaginationProps) {
    return (
        <div className='flex w-full flex-col-reverse items-center justify-between gap-4 overflow-auto p-1 sm:flex-row sm:gap-8'>
            <div className='text-muted-foreground flex-1 text-sm whitespace-nowrap'>
                {totalItems} row(s) total
            </div>
            <div className='flex flex-col-reverse items-center gap-4 sm:flex-row sm:gap-6 lg:gap-8'>
                <div className='flex items-center space-x-2'>
                    <p className='text-sm font-medium whitespace-nowrap'>
                        Rows per page
                    </p>
                    <Select
                        value={`${pagination.pageSize}`}
                        onValueChange={(value) => {
                            setPagination({
                                ...pagination,
                                pageSize: Number(value)
                            });
                        }}
                    >
                        <SelectTrigger className='h-8 w-[4.5rem] [&[data-size]]:h-8'>
                            <SelectValue placeholder={pagination.pageSize} />
                        </SelectTrigger>
                        <SelectContent side='top'>
                            {[10, 20, 30, 40, 50].map((pageSize) => (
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
                    Page {pagination.pageIndex} of {pagination.pageSize}
                </div>
                <div className='flex items-center space-x-2'>
                    <Button
                        aria-label='Go to first page'
                        variant='outline'
                        size='icon'
                        className='hidden size-8 lg:flex'
                        onClick={() =>
                            setPagination({
                                ...pagination,
                                pageIndex: 1
                            })
                        }
                        disabled={pagination.pageIndex === 1}
                    >
                        <ChevronsLeft />
                    </Button>
                    <Button
                        aria-label='Go to previous page'
                        variant='outline'
                        size='icon'
                        className='size-8'
                        onClick={() =>
                            setPagination({
                                ...pagination,
                                pageIndex: pagination.pageIndex - 1
                            })
                        }
                        disabled={pagination.pageIndex === 1}
                    >
                        <ChevronLeftIcon />
                    </Button>
                    <Button
                        aria-label='Go to next page'
                        variant='outline'
                        size='icon'
                        className='size-8'
                        onClick={() =>
                            setPagination({
                                ...pagination,
                                pageIndex: pagination.pageIndex + 1
                            })
                        }
                        disabled={
                            pagination.pageIndex ===
                            Math.ceil(totalItems / pagination.pageSize)
                        }
                    >
                        <ChevronRightIcon />
                    </Button>
                    <Button
                        aria-label='Go to last page'
                        variant='outline'
                        size='icon'
                        className='hidden size-8 lg:flex'
                        onClick={() =>
                            setPagination({
                                ...pagination,
                                pageIndex: Math.ceil(
                                    totalItems / pagination.pageSize
                                )
                            })
                        }
                        disabled={
                            pagination.pageIndex ===
                            Math.ceil(totalItems / pagination.pageSize)
                        }
                    >
                        <ChevronsRight />
                    </Button>
                </div>
            </div>
        </div>
    );
}
