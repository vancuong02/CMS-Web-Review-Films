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
import { GripVertical } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import dynamicService from "@/services/dynamic.service";
import { DataTableSkeleton } from "@/components/ui/table/data-table-skeleton";

interface DynamicTableParams<TData, TValue> {
    data: TData[];
    totalItems: number;
    columns: ColumnDef<TData, TValue>[];
    isLoading: boolean;
    pageIndex: number;
    pageSize: number;
    onReorder?: (newData: TData[]) => void;
    fetchData?: () => Promise<void>;
}

export function DynamicTable<TData, TValue>({
    data,
    totalItems,
    columns,
    isLoading,
    pageIndex,
    pageSize,
    onReorder,
    fetchData
}: DynamicTableParams<TData, TValue>) {
    const [items, setItems] = useState<TData[]>(data);
    const [draggedItem, setDraggedItem] = useState<TData | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const pageCount = Math.ceil(totalItems / pageSize);

    // Update items when data changes
    useEffect(() => {
        setItems(data);
    }, [data]);

    const { table } = useDataTable({
        data: items,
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

    const handleDragStart = (e: React.DragEvent, item: TData) => {
        setDraggedItem(item);
        e.dataTransfer.effectAllowed = "move";
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
    };

    const handleDrop = async (e: React.DragEvent, targetItem: TData) => {
        e.preventDefault();
        if (!draggedItem || draggedItem === targetItem) return;

        const draggedIndex = items.findIndex((item) => item === draggedItem);
        const targetIndex = items.findIndex((item) => item === targetItem);

        const newItems = [...items];
        const [movedItem] = newItems.splice(draggedIndex, 1);
        newItems.splice(targetIndex, 0, movedItem);

        // Update tempOrder for all items
        const updatedItems = newItems.map((item, index) => ({
            ...item,
            order: index + 1
        }));

        setItems(updatedItems);
        setDraggedItem(null);

        try {
            setIsSaving(true);
            const orderData = updatedItems.map((item: any) => ({
                id: item.id,
                order: item.order
            }));

            await dynamicService.orderDynamic(orderData);
            toast.success("Order updated successfully");
            onReorder?.(updatedItems);
            fetchData?.();
        } catch (error) {
            toast.error("Failed to update order");
            // Revert changes if API call fails
            setItems(data);
        } finally {
            setIsSaving(false);
        }
    };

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
        <div className='flex h-[calc(100vh-300px)] flex-col space-y-4'>
            <DataTableToolbar table={table} onReload={fetchData} />

            <div className='relative flex flex-1'>
                <div className='absolute inset-0 flex overflow-hidden rounded-lg border'>
                    <ScrollArea className='h-full w-full'>
                        <Table>
                            <TableHeader className='bg-muted'>
                                {table.getHeaderGroups().map((headerGroup) => (
                                    <TableRow key={headerGroup.id}>
                                        <TableHead className='w-12'></TableHead>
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
                                            className={`cursor-move transition-colors ${
                                                draggedItem === row.original
                                                    ? "bg-blue-50 opacity-50"
                                                    : ""
                                            }`}
                                            draggable
                                            onDragStart={(e) =>
                                                handleDragStart(e, row.original)
                                            }
                                            onDragOver={handleDragOver}
                                            onDrop={(e) =>
                                                handleDrop(e, row.original)
                                            }
                                        >
                                            <TableCell className='w-12'>
                                                <GripVertical className='h-4 w-4 text-gray-400' />
                                            </TableCell>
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
                                                table.getAllColumns().length + 1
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
}
