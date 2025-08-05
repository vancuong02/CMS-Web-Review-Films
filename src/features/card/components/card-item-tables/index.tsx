"use client";

import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";

import { useDataTable } from "@/hooks/use-data-table";

import { ColumnDef } from "@tanstack/react-table";

interface CardTableParams<TData, TValue> {
    data: TData[];
    totalItems: number;
    columns: ColumnDef<TData, TValue>[];
    isLoading: boolean;
    pageIndex: number;
    pageSize: number;
    onReload?: () => void;
}

export function CardTable<TData, TValue>({
    data,
    totalItems,
    columns,
    isLoading,
    pageSize,
    pageIndex,
    onReload
}: CardTableParams<TData, TValue>) {
    const pageCount = Math.ceil(totalItems / pageSize);

    const { table } = useDataTable({
        data, // card data
        columns, // card columns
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
        <DataTable table={table} isLoading={isLoading} totalItems={totalItems}>
            <DataTableToolbar table={table} onReload={onReload} />
        </DataTable>
    );
}

// Re-export columns for convenience
export { columnsUnused } from "./columns";
