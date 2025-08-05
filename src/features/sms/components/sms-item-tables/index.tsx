"use client";

import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { useDataTable } from "@/hooks/use-data-table";
import { ColumnDef } from "@tanstack/react-table";
import { getDefaultDateFilterValueTransactions } from "@/components/ui/table/data-table-date-filter";

interface TableParams<TData, TValue> {
    data: TData[];
    totalItems: number;
    columns: ColumnDef<TData, TValue>[];
    isLoading: boolean;
    pageIndex: number;
    pageSize: number;
    onReload?: () => void;
}
export function SmsTable<TData, TValue>({
    data,
    totalItems,
    columns,
    isLoading,
    pageIndex,
    pageSize,
    onReload
}: TableParams<TData, TValue>) {
    const pageCount = Math.ceil(totalItems / pageSize);

    const { table } = useDataTable({
        data, // user data
        columns, // user columns
        pageCount: pageCount,
        shallow: false,
        debounceMs: 500,
        initialState: {
            pagination: {
                pageIndex: pageIndex,
                pageSize: pageSize
            },
            columnFilters: [
                {
                    id: "fromDateSms",
                    value: getDefaultDateFilterValueTransactions("fromDate")
                },
                {
                    id: "toDateSms",
                    value: getDefaultDateFilterValueTransactions("toDate")
                }
            ]
        }
    });

    return (
        <div className='flex flex-1 flex-col space-y-4'>
            <DataTableToolbar
                table={table}
                onReload={onReload}
            ></DataTableToolbar>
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
