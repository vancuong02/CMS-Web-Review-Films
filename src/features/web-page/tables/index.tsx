"use client";

import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { Button } from "@/components/ui/button";
import { ArrowUpDown } from "lucide-react";

import { useDataTable } from "@/hooks/use-data-table";

import { ColumnDef } from "@tanstack/react-table";
import ProtectedRole from "@/components/ProtectedRole";
import { PERMISSIONS } from "@/config/permissions";

interface PageTableParams<TData, TValue> {
    data: TData[];
    totalItems: number;
    columns: ColumnDef<TData, TValue>[];
    isLoading: boolean;
    pageIndex: number;
    pageSize: number;
    onSort?: () => void;
    isSorting?: boolean;
    onRowClick?: (row: TData) => void;
    onReload: () => void;
}

export function PageTable<TData, TValue>({
    data,
    totalItems,
    columns,
    isLoading,
    pageSize,
    onSort,
    isSorting = false,
    onRowClick,
    pageIndex,
    onReload
}: PageTableParams<TData, TValue>) {
    const pageCount = Math.ceil(totalItems / pageSize);

    const { table } = useDataTable({
        data, // page item data
        columns, // page item columns
        pageCount: pageCount,
        shallow: false, //Setting to false triggers a network request with the updated querystring.
        debounceMs: 500,
        initialState: {
            pagination: {
                pageIndex: pageIndex,
                pageSize: pageSize
            }
        }
    });

    return (
        <div className='flex flex-1 flex-col space-y-4'>
            <DataTableToolbar table={table} onReload={onReload}>
                <ProtectedRole id={PERMISSIONS.PageManagement.roles.orderPage}>
                    {onSort && (
                        <Button
                            variant='outline'
                            size='sm'
                            onClick={onSort}
                            disabled={isSorting}
                            className='ml-auto'
                        >
                            <ArrowUpDown className='mr-2 h-4 w-4' />
                            {isSorting ? "Sorting..." : "Order"}
                        </Button>
                    )}
                </ProtectedRole>
            </DataTableToolbar>
            <div className='relative flex flex-1'>
                <DataTable
                    table={table}
                    isLoading={isLoading}
                    totalItems={totalItems}
                    onRowClick={onRowClick}
                />
            </div>
        </div>
    );
}
