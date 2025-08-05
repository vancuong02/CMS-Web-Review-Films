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
import { DataTableSkeleton } from "@/components/ui/table/data-table-skeleton";
import { Heading } from "@/components/ui/heading";
import { PlusIcon } from "lucide-react";
import { Separator } from "@radix-ui/react-separator";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { useParams } from "next/navigation";
import ProtectedRole from "@/components/ProtectedRole";
import { PERMISSIONS } from "@/config/permissions";

interface LuckyDrawPoolTableParams<TData, TValue> {
    data: TData[];
    totalItems: number;
    columns: ColumnDef<TData, TValue>[];
    isLoading: boolean;
    pageIndex: number;
    pageSize: number;
    fetchLuckyDrawPools: () => Promise<void>;
    onReload?: () => void;
}

export function LuckyDrawPoolTable<TData, TValue>({
    data,
    totalItems,
    columns,
    isLoading,
    pageIndex,
    pageSize,
    onReload
}: LuckyDrawPoolTableParams<TData, TValue>) {
    const pageCount = Math.ceil(totalItems / pageSize);
    const params = useParams();
    const id = Number(params.id);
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

    return (
        <div className='space-y-4 p-6'>
            <div className='mb-2 flex items-center justify-between'>
                <Heading
                    title='Pool Lucky Draw'
                    description='List of pool lucky draw'
                    backUrl={`/lucky-event-management/lucky-draw`}
                />
                <ProtectedRole
                    id={PERMISSIONS.LuckyDraw.roles.createPoolLuckyDraw}
                >
                    <Link
                        href={`/lucky-event-management/lucky-draw/list-pool/${id}/new`}
                        className={cn(
                            buttonVariants(),
                            "flex items-center gap-1 text-xs md:text-sm"
                        )}
                    >
                        <PlusIcon className='h-4 w-4' /> Add New
                    </Link>
                </ProtectedRole>
            </div>
            <Separator />

            <DataTableToolbar table={table} onReload={onReload} />

            <div className='max-h-[500px] overflow-x-auto rounded-lg border'>
                <Table>
                    <TableHeader className='bg-muted'>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <TableHead
                                        key={header.id}
                                        colSpan={header.colSpan}
                                    >
                                        {header.isPlaceholder
                                            ? null
                                            : flexRender(
                                                  header.column.columnDef
                                                      .header,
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
                                        row.getIsSelected() && "selected"
                                    }
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id}>
                                            {flexRender(
                                                cell.column.columnDef.cell,
                                                cell.getContext()
                                            )}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={table.getAllColumns().length}
                                    className='h-24 text-center'
                                >
                                    No results.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <DataTablePagination
                table={table}
                pageIndex={table.getState().pagination.pageIndex}
                pageSize={table.getState().pagination.pageSize}
                pageCount={table.getPageCount()}
                totalItems={totalItems}
            />
        </div>
    );
}

// Re-export columns for convenience
export { columns } from "./columns";
