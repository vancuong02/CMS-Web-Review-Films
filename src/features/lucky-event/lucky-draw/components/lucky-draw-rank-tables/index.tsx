"use client";

import React from "react";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { flexRender } from "@tanstack/react-table";
import Link from "next/link";
import { PlusIcon, Trash2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Heading } from "@/components/ui/heading";
import { useDataTable } from "@/hooks/use-data-table";

import { ColumnDef } from "@tanstack/react-table";
import { DataTableSkeleton } from "@/components/ui/table/data-table-skeleton";
import { Separator } from "@/components/ui/separator";
import { useParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertModal } from "@/components/modal/alert-modal";
import { useState } from "react";
import { toast } from "sonner";
import luckyDrawService from "@/services/lucky-draw.service";
import { IRankingLuckyDraw } from "@/types/lucky-draw.type";
import Image from "next/image";
import ProtectedRole from "@/components/ProtectedRole";
import { PERMISSIONS } from "@/config/permissions";

interface LuckyDrawRankTableParams {
    data: IRankingLuckyDraw[];
    columns: ColumnDef<IRankingLuckyDraw>[];
    isLoading: boolean;
    fetchDataRanking: () => Promise<void>;
    onReload?: () => void;
}

export function LuckyDrawRankTable({
    data,
    columns,
    isLoading,
    fetchDataRanking,
    onReload
}: LuckyDrawRankTableParams) {
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedPrize, setSelectedPrize] = useState<{
        rankingId: number;
        prizeId: string;
    } | null>(null);

    const { table } = useDataTable({
        data,
        columns,
        shallow: false,
        debounceMs: 500,
        pageCount: 1,
        getRowCanExpand: () => true
    });

    const params = useParams();
    const id = Number(params.eventId);

    const handleDeletePrize = async () => {
        if (!selectedPrize) return;

        try {
            await luckyDrawService.deletePrizeFromRanking(
                selectedPrize.rankingId,
                selectedPrize.prizeId
            );
            toast.success("Prize deleted successfully");
            await fetchDataRanking();
        } catch (error) {
            toast.error("Failed to delete prize");
        } finally {
            setIsDeleteModalOpen(false);
            setSelectedPrize(null);
        }
    };

    if (isLoading) {
        return (
            <DataTableSkeleton
                columnCount={table.getAllColumns().length}
                rowCount={10}
                withViewOptions
            />
        );
    }

    return (
        <div className='space-y-4 p-6'>
            <div className='mb-2 flex items-center justify-between'>
                <Heading
                    title='Prize Tier Lucky Draw'
                    description='List of prize tier lucky draw'
                />
                <ProtectedRole id={PERMISSIONS.LuckyDraw.roles.createPrizeTier}>
                    <Link
                        href={`/lucky-event-management/lucky-draw/list-prize-tier/${id}/new`}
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

            <div className='max-h-[650px] overflow-x-auto rounded-lg border'>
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
                                <React.Fragment key={row.id}>
                                    <TableRow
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
                                    {row.getIsExpanded() && (
                                        <TableRow>
                                            <TableCell
                                                colSpan={
                                                    table.getAllColumns().length
                                                }
                                                className=''
                                            >
                                                <div className='p-4'>
                                                    <h4 className='mb-4 font-semibold'>
                                                        Prize List
                                                    </h4>
                                                    <div className='rounded-md border'>
                                                        <Table>
                                                            <TableHeader className='bg-muted overflow-hidden'>
                                                                <TableRow>
                                                                    <TableHead className='w-[100px]'>
                                                                        Icon
                                                                    </TableHead>
                                                                    <TableHead className='w-[200px]'>
                                                                        Name
                                                                    </TableHead>
                                                                    <TableHead className='w-[200px]'>
                                                                        Description
                                                                    </TableHead>
                                                                    <TableHead className='w-[100px]'>
                                                                        Type
                                                                    </TableHead>

                                                                    <TableHead className='w-[100px]'>
                                                                        Quantity
                                                                    </TableHead>
                                                                    <TableHead className='w-[150px]'>
                                                                        Details
                                                                    </TableHead>
                                                                    <TableHead className='w-[80px]'>
                                                                        Actions
                                                                    </TableHead>
                                                                </TableRow>
                                                            </TableHeader>
                                                            <TableBody>
                                                                {row.original.prizeList?.map(
                                                                    (prize) => (
                                                                        <TableRow
                                                                            key={
                                                                                prize.id
                                                                            }
                                                                            className='min-h-[48px] align-middle'
                                                                        >
                                                                            <TableCell className='text-center'>
                                                                                <div className='relative mx-2 h-14 w-14'>
                                                                                    <Image
                                                                                        fill
                                                                                        className='object-covẻ rounded-lg'
                                                                                        alt={
                                                                                            "icon"
                                                                                        }
                                                                                        src={
                                                                                            prize.icon ||
                                                                                            "/images/empty-image.jpg"
                                                                                        }
                                                                                    />
                                                                                </div>
                                                                            </TableCell>
                                                                            <TableCell className='font-semibold'>
                                                                                {prize.labels.find(
                                                                                    (
                                                                                        label
                                                                                    ) =>
                                                                                        label.languageCode ===
                                                                                        "en"
                                                                                )
                                                                                    ?.name ||
                                                                                    "—"}
                                                                            </TableCell>
                                                                            <TableCell>
                                                                                {prize.labels.find(
                                                                                    (
                                                                                        label
                                                                                    ) =>
                                                                                        label.languageCode ===
                                                                                        "en"
                                                                                )
                                                                                    ?.description ||
                                                                                    "—"}
                                                                            </TableCell>

                                                                            <TableCell>
                                                                                <Badge
                                                                                    variant='outline'
                                                                                    className={
                                                                                        prize.type ===
                                                                                        "CARD"
                                                                                            ? "border-blue-200 text-blue-600"
                                                                                            : prize.type ===
                                                                                                "PACKAGE"
                                                                                              ? "border-orange-200 text-orange-600"
                                                                                              : prize.type ===
                                                                                                  "SPIN_ROLL"
                                                                                                ? "border-purple-200 text-purple-600"
                                                                                                : "border-gray-200 text-gray-600"
                                                                                    }
                                                                                >
                                                                                    {
                                                                                        prize.type
                                                                                    }
                                                                                </Badge>
                                                                            </TableCell>

                                                                            <TableCell>
                                                                                {
                                                                                    prize.prizeQuantity
                                                                                }
                                                                            </TableCell>

                                                                            <TableCell>
                                                                                {prize.type ===
                                                                                    "PACKAGE" &&
                                                                                prize.packageCode
                                                                                    ? `Package: ${prize.packageCode}`
                                                                                    : prize.type ===
                                                                                            "CARD" &&
                                                                                        prize.cardDenominationCode
                                                                                      ? `Card: ${prize.cardDenominationCode}`
                                                                                      : prize.type ===
                                                                                              "SPIN_ROLL" &&
                                                                                          prize.spinCount
                                                                                        ? `Spin Count: ${prize.spinCount}`
                                                                                        : "—"}
                                                                            </TableCell>

                                                                            <TableCell>
                                                                                <Button
                                                                                    variant='ghost'
                                                                                    size='icon'
                                                                                    onClick={() => {
                                                                                        setSelectedPrize(
                                                                                            {
                                                                                                rankingId:
                                                                                                    row
                                                                                                        .original
                                                                                                        .id,
                                                                                                prizeId:
                                                                                                    prize.id
                                                                                            }
                                                                                        );
                                                                                        setIsDeleteModalOpen(
                                                                                            true
                                                                                        );
                                                                                    }}
                                                                                    title='Delete'
                                                                                >
                                                                                    <Trash2 className='text-default h-4 w-4' />
                                                                                </Button>
                                                                            </TableCell>
                                                                        </TableRow>
                                                                    )
                                                                )}
                                                            </TableBody>
                                                        </Table>
                                                    </div>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </React.Fragment>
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

            <AlertModal
                isOpen={isDeleteModalOpen}
                onClose={() => {
                    setIsDeleteModalOpen(false);
                    setSelectedPrize(null);
                }}
                onConfirm={handleDeletePrize}
                loading={false}
                title='Delete Prize'
                description='Are you sure you want to delete this prize? This action cannot be undone.'
            />
        </div>
    );
}

// Re-export columns for convenience
export { columns } from "./columns";
