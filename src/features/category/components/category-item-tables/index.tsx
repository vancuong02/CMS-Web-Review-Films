"use client";

import React, { useState } from "react";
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
import { FlatCategoryRow } from "@/utils/flattenCategoryData";
import { DataTableSkeleton } from "@/components/ui/table/data-table-skeleton";

interface CategoryTableParams<TData, TValue> {
    data: TData[];
    totalItems: number;
    columns:
        | ((
              expanded: number[],
              handleToggle: (id: number) => void
          ) => ColumnDef<TData, TValue>[])
        | ColumnDef<TData, TValue>[];
    isLoading: boolean;
    pageIndex: number;
    pageSize: number;
    onReload?: () => void;
}

export function CategoryTable<TData extends FlatCategoryRow, TValue>({
    data,
    totalItems,
    pageIndex,
    pageSize,
    isLoading,
    columns: columnsProp,
    onReload
}: CategoryTableParams<TData, TValue>) {
    const pageCount = Math.ceil(totalItems / pageSize);
    const [expanded, setExpanded] = useState<number[]>([]);
    const handleToggle = (id: number) => {
        setExpanded((prev) =>
            prev.includes(id) ? prev.filter((gid) => gid !== id) : [...prev, id]
        );
    };
    // Inject expanded and handleToggle into columns
    const columns: ColumnDef<TData, TValue>[] =
        typeof columnsProp === "function"
            ? columnsProp(expanded, handleToggle)
            : columnsProp;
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
    const parentRows = data.filter((row) => row.isParent);
    return (
        <div className='flex h-[calc(100vh-300px)] flex-col space-y-4'>
            <DataTableToolbar table={table} onReload={onReload} />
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
                                {parentRows.length ? (
                                    parentRows.map((parent) => (
                                        <React.Fragment key={parent.id}>
                                            <TableRow className='hover:bg-muted/50 select-none'>
                                                {table
                                                    .getRowModel()
                                                    .rows.find(
                                                        (row) =>
                                                            row.original.id ===
                                                            parent.id
                                                    )
                                                    ?.getVisibleCells()
                                                    .map((cell) => (
                                                        <TableCell
                                                            key={cell.id}
                                                        >
                                                            {flexRender(
                                                                cell.column
                                                                    .columnDef
                                                                    .cell,
                                                                cell.getContext()
                                                            )}
                                                        </TableCell>
                                                    ))}
                                            </TableRow>
                                            {expanded.includes(parent.id) &&
                                                data
                                                    .filter(
                                                        (row) =>
                                                            !row.isParent &&
                                                            row.parentId ===
                                                                parent.id
                                                    )
                                                    .map((child) => (
                                                        <TableRow
                                                            key={child.id}
                                                            className='hover:bg-muted/50'
                                                        >
                                                            {table
                                                                .getRowModel()
                                                                .rows.find(
                                                                    (row) =>
                                                                        row
                                                                            .original
                                                                            .id ===
                                                                        child.id
                                                                )
                                                                ?.getVisibleCells()
                                                                .map((cell) => (
                                                                    <TableCell
                                                                        key={
                                                                            cell.id
                                                                        }
                                                                    >
                                                                        {flexRender(
                                                                            cell
                                                                                .column
                                                                                .columnDef
                                                                                .cell,
                                                                            cell.getContext()
                                                                        )}
                                                                    </TableCell>
                                                                ))}
                                                        </TableRow>
                                                    ))}
                                        </React.Fragment>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell
                                            colSpan={columns.length}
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
}
