"use client";

import { Column, ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { IRankingLuckyDraw } from "@/types/lucky-draw.type";
import { CellAction } from "./cell-action";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export const columns = (
    fetchLuckyDrawsRanking: () => Promise<void>
): ColumnDef<IRankingLuckyDraw>[] => [
    {
        id: "expand",
        header: () => null,
        cell: ({ row }) => {
            return (
                <Button
                    variant='ghost'
                    onClick={() => row.toggleExpanded()}
                    className='h-8 w-8 p-0'
                >
                    {row.getIsExpanded() ? (
                        <ChevronDown className='h-4 w-4' />
                    ) : (
                        <ChevronRight className='h-4 w-4' />
                    )}
                </Button>
            );
        },
        size: 40
    },
    {
        id: "No",
        accessorKey: "No",
        header: () => <div className='text-center'>No</div>,
        cell: ({ row }) => <div className='text-center'>{row.index + 1}</div>,
        size: 40
    },
    {
        id: "name",
        accessorKey: "name",
        enableSorting: false,
        header: ({
            column
        }: {
            column: Column<IRankingLuckyDraw, unknown>;
        }) => <DataTableColumnHeader column={column} title='Name' />,
        cell: ({ row }) => (
            <div>
                {
                    row.original.levelNames.find(
                        (item: any) => item.languageCode === "en"
                    )?.name
                }
            </div>
        ),
        enableColumnFilter: true,
        meta: {
            variant: "text",
            label: "Name",
            placeholder: "Filter by Name"
        },
        size: 150
    },
    {
        id: "Prize Level",
        accessorKey: "prizeLevel",
        enableSorting: false,
        header: ({
            column
        }: {
            column: Column<IRankingLuckyDraw, unknown>;
        }) => <DataTableColumnHeader column={column} title='Prize Level' />,
        cell: ({ row }) => <div>{row.original.prizeLevel}</div>,
        size: 120
    },

    {
        id: "Quantity",
        accessorKey: "quantity",
        enableSorting: false,
        header: ({
            column
        }: {
            column: Column<IRankingLuckyDraw, unknown>;
        }) => <DataTableColumnHeader column={column} title='Quantity' />,
        cell: ({ row }) => <div>{row.original.quantity}</div>,
        size: 120
    },
    {
        id: "type",
        accessorKey: "type",
        enableSorting: false,
        header: ({
            column
        }: {
            column: Column<IRankingLuckyDraw, unknown>;
        }) => <DataTableColumnHeader column={column} title='Type' />,
        cell: ({ row }) => {
            const type = row.original.type;
            return (
                <Badge
                    variant={type === "WEEK" ? "success" : "destructive"}
                    className='text-xs'
                >
                    {type}
                </Badge>
            );
        },
        enableColumnFilter: true,
        size: 120,
        meta: {
            label: "Type",
            options: [
                { value: "WEEK", label: "Week" },
                { value: "MONTH", label: "Month" }
            ],
            placeholder: "Filter by type...",
            variant: "select"
        }
    },
    {
        id: "actions",
        header: ({
            column
        }: {
            column: Column<IRankingLuckyDraw, unknown>;
        }) => (
            <div className='flex justify-center'>
                {" "}
                <DataTableColumnHeader column={column} title='Action' />
            </div>
        ),
        cell: ({ row }) => (
            <div className='text-center'>
                <CellAction
                    fetchLuckyDrawsRanking={fetchLuckyDrawsRanking}
                    data={row.original}
                />
            </div>
        )
    }
];
