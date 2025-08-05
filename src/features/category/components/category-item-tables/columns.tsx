"use client";

import { Column, ColumnDef } from "@tanstack/react-table";
import { CellAction } from "./cell-action";
import { FlatCategoryRow } from "@/utils/flattenCategoryData";
import { ChevronDown, CheckCircle2, XCircle, ChevronRight } from "lucide-react";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export const categoryColumns = (
    expanded: number[],
    handleToggle: (id: number) => void,
    pageIndex: number,
    pageSize: number,
    fetchData: () => Promise<void>
): ColumnDef<FlatCategoryRow>[] => [
    {
        id: "expander",
        header: "",
        cell: ({ row }) => {
            if (!row.original.isParent) return <span />;
            const isExpanded = expanded.includes(row.original.id);
            return (
                <button
                    onClick={() => handleToggle(row.original.id)}
                    style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer"
                    }}
                >
                    {isExpanded ? (
                        <ChevronDown size={18} />
                    ) : (
                        <ChevronRight size={18} />
                    )}
                </button>
            );
        },
        size: 40
    },
    {
        id: "Label",
        accessorKey: "translations",
        enableSorting: false,
        header: ({ column }: { column: Column<FlatCategoryRow, unknown> }) => (
            <DataTableColumnHeader column={column} title='Label' />
        ),
        cell: ({ row }) => {
            const isParent = row.original.isParent;
            const translation = row.original.translations.find(
                (item) => item.langCode === "en"
            );
            return (
                <span className={isParent ? "font-medium" : "pl-6"}>
                    {translation?.name || "-"}
                </span>
            );
        },
        size: 200
    },

    {
        id: "Code",
        accessorKey: "code",
        enableSorting: false,
        header: ({ column }: { column: Column<FlatCategoryRow, unknown> }) => (
            <DataTableColumnHeader column={column} title='Code' />
        ),
        cell: ({ row }) => <div>{row.original.code || "-"}</div>,
        size: 80
    },
    {
        id: "Slug",
        accessorKey: "slug",
        enableSorting: false,
        header: ({ column }: { column: Column<FlatCategoryRow, unknown> }) => (
            <DataTableColumnHeader column={column} title='Slug' />
        ),
        cell: ({ row }) => <span>{row.original.slug}</span>,
        size: 200
    },
    {
        id: "order",
        accessorKey: "order",
        enableSorting: false,
        header: ({ column }: { column: Column<FlatCategoryRow, unknown> }) => (
            <DataTableColumnHeader column={column} title='Order' />
        ),
        cell: ({ row }) => <span>{row.original.order}</span>,
        size: 80
    },

    {
        id: "isActive",
        accessorKey: "isActive",
        header: ({ column }: { column: Column<FlatCategoryRow, unknown> }) => (
            <DataTableColumnHeader column={column} title='Status' />
        ),
        cell: ({ cell }) => {
            const isActive = cell.getValue<boolean>();
            const Icon = isActive ? CheckCircle2 : XCircle;

            return (
                <Badge
                    variant={isActive ? "success" : "destructive"}
                    className={cn(
                        isActive
                            ? "bg-green-500 text-white"
                            : "bg-red-500 text-white"
                    )}
                >
                    <Icon />
                    {isActive ? "ACTIVE" : "INACTIVE"}
                </Badge>
            );
        }
    },
    {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
            return <CellAction data={row.original} fetchCategory={fetchData} />;
        },
        size: 80
    }
];
