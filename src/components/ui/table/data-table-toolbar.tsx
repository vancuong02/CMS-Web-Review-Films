"use client";

import type { Column, Table } from "@tanstack/react-table";
import * as React from "react";
import { useQueryState } from "nuqs";

import {
    DataTableDateFilter,
    getDefaultDateFilterValueTransactions
} from "@/components/ui/table/data-table-date-filter";
import { DataTableFacetedFilter } from "@/components/ui/table/data-table-faceted-filter";
import { DataTableSliderFilter } from "@/components/ui/table/data-table-slider-filter";
import { DataTableViewOptions } from "@/components/ui/table/data-table-view-options";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Cross2Icon, ReloadIcon } from "@radix-ui/react-icons";
import { getDefaultDateFilterValue } from "./data-table-date-filter";

interface DataTableToolbarProps<TData> extends React.ComponentProps<"div"> {
    table: Table<TData>;
    onReload?: () => void;
}

export function DataTableToolbar<TData>({
    table,
    children,
    className,
    onReload,
    ...props
}: DataTableToolbarProps<TData>) {
    const isFiltered = table.getState().columnFilters.length > 0;

    const columns = React.useMemo(
        () => table.getAllColumns().filter((column) => column.getCanFilter()),
        [table]
    );

    const onReset = React.useCallback(() => {
        table.resetColumnFilters();
    }, [table]);

    return (
        <div
            role='toolbar'
            aria-orientation='horizontal'
            className={cn(
                "flex w-full flex-col gap-3 p-2 sm:flex-row sm:items-start sm:justify-between sm:gap-2 sm:p-1",
                className
            )}
            {...props}
        >
            <div className='flex flex-1 flex-wrap items-center gap-2'>
                {columns.map((column) => (
                    <DataTableToolbarFilter key={column.id} column={column} />
                ))}
                {isFiltered && (
                    <Button
                        aria-label='Reset filters'
                        variant='outline'
                        size='sm'
                        className='border-dashed text-xs sm:text-sm'
                        onClick={onReset}
                    >
                        <Cross2Icon className='h-3 w-3 sm:h-4 sm:w-4' />
                        <span className='hidden sm:inline'>Reset</span>
                        <span className='sm:hidden'>Clear</span>
                    </Button>
                )}
            </div>
            <div className='flex items-center gap-2'>
                {children}
                {onReload && (
                    <Button
                        variant='outline'
                        size='sm'
                        onClick={onReload}
                        className='h-8 px-2 lg:px-3'
                    >
                        <ReloadIcon className='h-4 w-4' />
                    </Button>
                )}
                <DataTableViewOptions table={table} />
            </div>
        </div>
    );
}
interface DataTableToolbarFilterProps<TData> {
    column: Column<TData>;
}

function DataTableToolbarFilter<TData>({
    column
}: DataTableToolbarFilterProps<TData>) {
    const columnMeta = column.columnDef.meta;
    const [, setFromDateQueryState] = useQueryState("fromDate");
    const [, setToDateQueryState] = useQueryState("toDate");

    const onFilterRender = React.useCallback(() => {
        if (!columnMeta?.variant) return null;

        if (column.id === "fromDate") {
            return (
                <DataTableDateFilter
                    column={column}
                    title={columnMeta.label ?? column.id}
                    multiple={columnMeta.variant === "dateRange"}
                    defaultValue={getDefaultDateFilterValue("fromDate")}
                />
            );
        }
        if (column.id === "toDate") {
            return (
                <DataTableDateFilter
                    column={column}
                    title={columnMeta.label ?? column.id}
                    multiple={columnMeta.variant === "dateRange"}
                    defaultValue={getDefaultDateFilterValue("toDate")}
                />
            );
        }
        if (column.id === "fromDateTransactions") {
            return (
                <DataTableDateFilter
                    column={column}
                    title={columnMeta.label ?? column.id}
                    multiple={columnMeta.variant === "dateRange"}
                    defaultValue={getDefaultDateFilterValueTransactions(
                        "fromDate"
                    )}
                />
            );
        }
        if (column.id === "toDateTransactions") {
            return (
                <DataTableDateFilter
                    column={column}
                    title={columnMeta.label ?? column.id}
                    multiple={columnMeta.variant === "dateRange"}
                    defaultValue={getDefaultDateFilterValueTransactions(
                        "toDate"
                    )}
                />
            );
        }

        if (column.id === "fromDateSms") {
            return (
                <DataTableDateFilter
                    column={column}
                    title={columnMeta.label ?? column.id}
                    multiple={columnMeta.variant === "dateRange"}
                    defaultValue={getDefaultDateFilterValueTransactions(
                        "fromDate"
                    )}
                />
            );
        }

        if (column.id === "toDateSms") {
            return (
                <DataTableDateFilter
                    column={column}
                    title={columnMeta.label ?? column.id}
                    multiple={columnMeta.variant === "dateRange"}
                    defaultValue={getDefaultDateFilterValueTransactions(
                        "toDate"
                    )}
                />
            );
        }

        switch (columnMeta.variant) {
            case "text":
                return (
                    <Input
                        placeholder={columnMeta.placeholder ?? columnMeta.label}
                        value={(column.getFilterValue() as string) ?? ""}
                        onChange={(event) =>
                            column.setFilterValue(event.target.value)
                        }
                        className='h-8 w-full max-w-[200px] min-w-[120px] sm:w-40 lg:w-56'
                    />
                );

            case "number":
                return (
                    <div className='relative'>
                        <Input
                            type='number'
                            inputMode='numeric'
                            placeholder={
                                columnMeta.placeholder ?? columnMeta.label
                            }
                            value={(column.getFilterValue() as string) ?? ""}
                            onChange={(event) =>
                                column.setFilterValue(event.target.value)
                            }
                            className={cn(
                                "h-8 w-full max-w-[140px] min-w-[100px] sm:w-[120px]",
                                columnMeta.unit && "pr-8"
                            )}
                        />
                        {columnMeta.unit && (
                            <span className='bg-accent text-muted-foreground absolute top-0 right-0 bottom-0 flex items-center rounded-r-md px-2 text-xs sm:text-sm'>
                                {columnMeta.unit}
                            </span>
                        )}
                    </div>
                );

            case "range":
                return (
                    <DataTableSliderFilter
                        column={column}
                        title={columnMeta.label ?? column.id}
                    />
                );

            case "date":
            case "dateRange":
                return (
                    <DataTableDateFilter
                        column={column}
                        title={columnMeta.label ?? column.id}
                        multiple={columnMeta.variant === "dateRange"}
                        defaultValue={(columnMeta as any).defaultValue}
                    />
                );

            case "select":
            case "multiSelect":
                return (
                    <DataTableFacetedFilter
                        column={column}
                        title={columnMeta.label ?? column.id}
                        options={columnMeta.options ?? []}
                        multiple={columnMeta.variant === "multiSelect"}
                    />
                );

            default:
                return null;
        }
    }, [column, columnMeta, setFromDateQueryState, setToDateQueryState]);

    return onFilterRender();
}
