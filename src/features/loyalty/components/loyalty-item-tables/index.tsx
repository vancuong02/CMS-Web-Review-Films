"use client";

import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { useDataTable } from "@/hooks/use-data-table";
import { ColumnDef } from "@tanstack/react-table";
import { getDefaultDateFilterValue } from "@/components/ui/table/data-table-date-filter";
import { ExportLoyaltyButton } from "../export";

interface TableParams<TData, TValue> {
    data: TData[];
    totalItems: number;
    columns: ColumnDef<TData, TValue>[];
    isLoading: boolean;
    pageIndex: number;
    pageSize: number;
    onReload?: () => void;
    exportParams?: Record<string, any>;
    isExporting?: boolean;
    setIsExporting?: (val: boolean) => void;
}
export function LoyaltyTable<TData, TValue>({
    data,
    totalItems,
    columns,
    isLoading,
    pageIndex,
    pageSize,
    onReload,
    exportParams,
    isExporting,
    setIsExporting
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
                    id: "fromDate",
                    value: getDefaultDateFilterValue("fromDate")
                },
                {
                    id: "toDate",
                    value: getDefaultDateFilterValue("toDate")
                }
            ]
        }
    });

    return (
        <div className='flex flex-1 flex-col space-y-4'>
            <DataTableToolbar table={table} onReload={onReload}>
                {exportParams && (
                    <ExportLoyaltyButton
                        params={exportParams}
                        disabled={isLoading || isExporting}
                        isExporting={isExporting}
                        setIsExporting={setIsExporting}
                    />
                )}
            </DataTableToolbar>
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
