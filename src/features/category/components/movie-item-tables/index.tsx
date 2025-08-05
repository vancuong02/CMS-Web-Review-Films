"use client";

import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { DataTablePagination } from "@/components/ui/table/data-table-pagination";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { flexRender } from "@tanstack/react-table";
import { useDataTable } from "@/hooks/use-data-table";
import { ColumnDef } from "@tanstack/react-table";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { forwardRef, useImperativeHandle } from "react";
import { DataTableSkeleton } from "@/components/ui/table/data-table-skeleton";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";

interface MovieItemTableParams<TData, TValue> {
    data: TData[];
    totalItems: number;
    columns: ColumnDef<TData, TValue>[];
    isLoading: boolean;
    pageIndex: number;
    pageSize: number;
    onReload?: () => void;
    onSave?: (selectedRows: TData[]) => void;
}

export const MovieItemTable = forwardRef(function MovieItemTable<TData, TValue>(
    {
        data,
        totalItems,
        columns,
        isLoading,
        pageIndex,
        pageSize,
        onSave
    }: MovieItemTableParams<TData, TValue>,
    ref: React.ForwardedRef<any>
) {
    const pageCount = Math.ceil(totalItems / pageSize);

    const { table } = useDataTable({
        data,
        columns,
        pageCount: pageCount,
        shallow: false,
        debounceMs: 500,
        initialState: {
            pagination: {
                pageIndex: pageIndex,
                pageSize: pageSize
            }
        }
    });

    useImperativeHandle(ref, () => table, [table]);

    if (isLoading) {
        return (
            <DataTableSkeleton
                columnCount={table.getAllColumns().length}
                rowCount={table.getState().pagination.pageSize}
                withViewOptions
                withPagination
            />
        );
    }

    const selectedRows = table
        .getFilteredSelectedRowModel()
        .rows.map((r) => r.original);

    return (
        <div className='flex h-[calc(100vh-100px)] flex-col space-y-4 p-4'>
            <div className='mb-4 flex justify-between'>
                <Heading
                    title='Movie Category'
                    description='Manage movie category'
                />
                {onSave && (
                    <Button
                        onClick={() => onSave(selectedRows)}
                        disabled={selectedRows.length === 0}
                    >
                        Save
                    </Button>
                )}
            </div>
            <DataTableToolbar table={table} />

            <div className='relative flex flex-1'>
                <div className='absolute inset-0 flex overflow-hidden rounded-lg border'>
                    <ScrollArea className='h-full w-full'>
                        <Table>
                            <TableHeader className='bg-muted'>
                                {table.getHeaderGroups().map((headerGroup) => (
                                    <TableRow key={headerGroup.id}>
                                        {headerGroup.headers.map((header) => (
                                            <TableHead
                                                key={header.id}
                                                colSpan={header.colSpan}
                                                className='whitespace-nowrap'
                                            >
                                                {header.isPlaceholder
                                                    ? null
                                                    : flexRender(
                                                          header.column
                                                              .columnDef.header,
                                                          header.getContext()
                                                      )}
                                            </TableHead>
                                        ))}
                                    </TableRow>
                                ))}
                            </TableHeader>
                            <TableBody>
                                {table.getRowModel().rows?.length ? (
                                    table.getRowModel().rows.map((row) => (
                                        <TableRow
                                            key={row.id}
                                            data-state={
                                                row.getIsSelected() &&
                                                "selected"
                                            }
                                        >
                                            {row
                                                .getVisibleCells()
                                                .map((cell) => (
                                                    <TableCell
                                                        key={cell.id}
                                                        className='whitespace-nowrap'
                                                    >
                                                        {flexRender(
                                                            cell.column
                                                                .columnDef.cell,
                                                            cell.getContext()
                                                        )}
                                                    </TableCell>
                                                ))}
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell
                                            colSpan={
                                                table.getAllColumns().length
                                            }
                                            className='h-24 text-center'
                                        >
                                            No results.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                        <ScrollBar orientation='horizontal' />
                    </ScrollArea>
                </div>
            </div>

            <div className='flex-none'>
                <DataTablePagination
                    table={table}
                    pageIndex={table.getState().pagination.pageIndex}
                    pageSize={table.getState().pagination.pageSize}
                    pageCount={table.getPageCount()}
                    totalItems={totalItems}
                />
            </div>
        </div>
    );
});
