"use client";

import { ColumnDef } from "@tanstack/react-table";
import { useDataTable } from "@/hooks/use-data-table";
import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";

interface UserTableParams<TData, TValue> {
    data: TData[];
    totalItems: number;
    columns: ColumnDef<TData, TValue>[];
    isLoading: boolean;
    pageIndex: number;
    pageSize: number;
    onReload?: () => void;
}
export function UserTable<TData, TValue>({
    data,
    totalItems,
    columns,
    isLoading,
    pageIndex,
    pageSize,
    onReload
}: UserTableParams<TData, TValue>) {
    const pageCount = Math.ceil(totalItems / pageSize);

    const { table } = useDataTable({
        data, // user data
        columns, // user columns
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
            <DataTableToolbar table={table} onReload={onReload} />
            <div className='relative flex flex-1'>
                <DataTable
                    table={table}
                    isLoading={isLoading}
                    totalItems={totalItems}
                />
            </div>
        </div>
    );
}
