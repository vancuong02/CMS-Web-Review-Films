"use client";

import { Column, ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { ICodePoolLuckyDraw } from "@/types/lucky-draw.type";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import { useState } from "react";
import luckyDrawService from "@/services/lucky-draw.service";
import { useParams } from "next/navigation";
import { toast } from "sonner";

interface PrizeItem {
    id: string;
    name: string;
    type: string;
    description: string;
    prizeQuantity: number;
    packageCode?: string;
    cardDenominationCode?: string;
    spinCount?: number;
    pointQuantity?: number;
}

interface PrizeLevel {
    id: number;
    prizeLevel: number;
    items: PrizeItem[];
}

interface ICodePoolLuckyDrawWithPrizes extends ICodePoolLuckyDraw {
    poolId?: number;
}

interface PrizeSelectorProps {
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    code: string;
    id: number;
    onRefresh?: () => void;
}

interface AvailablePrizeResponse {
    id: number;
    prizeLevel: number;
    items: PrizeItem[];
}

const PrizeSelector = ({
    defaultValue,
    onValueChange,
    id,
    onRefresh
}: PrizeSelectorProps) => {
    const params = useParams();
    const poolId = Number(params.poolId);
    const [prizes, setPrizes] = useState<PrizeLevel[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedPrize, setSelectedPrize] = useState<string>(
        defaultValue || ""
    );
    const [fetched, setFetched] = useState(false);

    const fetchPrizes = async () => {
        if (!poolId || fetched) return;
        try {
            setLoading(true);
            const response = await luckyDrawService.getAvailablePrize(poolId);
            const transformedData = (
                response as unknown as AvailablePrizeResponse[]
            ).map((level) => ({
                id: level.id,
                prizeLevel: level.prizeLevel,
                items: level.items || []
            }));
            setPrizes(transformedData);
            setFetched(true);
        } catch (error) {
            toast.error("Failed to load prizes");
        } finally {
            setLoading(false);
        }
    };

    const handlePrizeChange = async (value: string) => {
        try {
            setLoading(true);
            if (value === "null") {
                await luckyDrawService.updatePrizeWithCode(Number(id), {
                    prizeId: null,
                    prizeUuid: null
                });
                setSelectedPrize("");
                toast.success("Set to default successfully");
                if (onValueChange) onValueChange(value);
                if (onRefresh) onRefresh();
                return;
            }
            const selectedPrizeLevel = prizes.find((level) =>
                level.items.some((item) => item.id === value)
            );
            const selectedPrizeItem = selectedPrizeLevel?.items.find(
                (item) => item.id === value
            );

            if (!selectedPrizeLevel || !selectedPrizeItem) {
                throw new Error("Selected prize not found");
            }

            await luckyDrawService.updatePrizeWithCode(Number(id), {
                prizeId: selectedPrizeLevel.id,
                prizeUuid: selectedPrizeItem.id
            });

            setSelectedPrize(value);
            toast.success("Prize updated successfully");

            if (onValueChange) {
                onValueChange(value);
            }
            if (onRefresh) {
                onRefresh();
            }
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    const allPrizes = prizes.flatMap((level) =>
        level.items.map((item) => ({
            ...item,
            level: level.prizeLevel
        }))
    );

    return (
        <Select
            value={selectedPrize}
            onValueChange={handlePrizeChange}
            disabled={loading || !poolId}
            onOpenChange={(open) => {
                if (open) fetchPrizes();
            }}
        >
            <SelectTrigger className='w-[200px]'>
                <SelectValue
                    placeholder={loading ? "Loading..." : "Select a prize"}
                >
                    {selectedPrize
                        ? allPrizes.find((p) => p.id === selectedPrize)?.name ||
                          "No prize selected"
                        : "No prize selected"}
                </SelectValue>
            </SelectTrigger>
            <SelectContent>
                <SelectItem value='null'>Set default</SelectItem>
                {allPrizes.map((prize) => (
                    <SelectItem
                        key={`${prize.id}-${prize.level}-${prize.type}`}
                        value={prize.id}
                    >
                        <div className='flex flex-col'>
                            <span className='font-medium'>{prize.name}</span>
                            <span className='text-muted-foreground text-xs'>
                                Level {prize.level} - {prize.type}
                            </span>
                        </div>
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
};

export const codeColumns = (
    pageIndex: number,
    pageSize: number
): ColumnDef<ICodePoolLuckyDrawWithPrizes>[] => [
    {
        id: "No",
        accessorKey: "No",
        header: () => <div className='text-center'>No</div>,
        cell: ({ row }) => {
            return (
                <div className='text-center'>
                    {row.index + 1 + (Number(pageIndex) - 1) * Number(pageSize)}
                </div>
            );
        },
        size: 40
    },
    {
        id: "code",
        accessorKey: "code",
        enableSorting: false,
        header: ({
            column
        }: {
            column: Column<ICodePoolLuckyDrawWithPrizes, unknown>;
        }) => <DataTableColumnHeader column={column} title='Code' />,
        cell: ({ row }) => <div>{row.original.code}</div>,
        meta: {
            label: "Code",
            placeholder: "Filter by code...",
            variant: "text"
        },
        enableColumnFilter: true,
        size: 150
    },
    {
        id: "phoneNumber",
        accessorKey: "userPhoneNumber",
        enableSorting: false,
        header: ({
            column
        }: {
            column: Column<ICodePoolLuckyDrawWithPrizes, unknown>;
        }) => <DataTableColumnHeader column={column} title='Phone Number' />,
        cell: ({ row }) => <div>{row.original.userPhoneNumber}</div>,
        meta: {
            label: "Phone Number",
            placeholder: "Filter by phone number...",
            variant: "text"
        },
        enableColumnFilter: true,
        size: 150
    }

    // {
    //     id: "prizeName",
    //     accessorKey: "prizeName",
    //     enableSorting: false,
    //     header: ({
    //         column
    //     }: {
    //         column: Column<ICodePoolLuckyDrawWithPrizes, unknown>;
    //     }) => <DataTableColumnHeader column={column} title='Prize Name' />,
    //     cell: ({ row }) => <div>{row.original.prizeName}</div>,
    //     size: 150
    // },

    // {
    //     id: "prizeLevel",
    //     accessorKey: "prizeLevel",
    //     enableSorting: false,
    //     header: ({
    //         column
    //     }: {
    //         column: Column<ICodePoolLuckyDrawWithPrizes, unknown>;
    //     }) => <DataTableColumnHeader column={column} title='Prize Level' />,
    //     cell: ({ row }) => <div>{row.original.prizeLevel}</div>,
    //     size: 150
    // },

    // {
    //     id: "prize",
    //     accessorKey: "prizeName",
    //     enableSorting: false,
    //     header: ({
    //         column
    //     }: {
    //         column: Column<ICodePoolLuckyDrawWithPrizes, unknown>;
    //     }) => <DataTableColumnHeader column={column} title='Prize' />,
    //     cell: ({ row }) => (
    //         <PrizeSelector
    //             defaultValue={row.original.prizeName}
    //             onValueChange={(value) => {
    //                 console.log("Prize selected:", value);
    //             }}
    //             code={row.original.code}
    //             id={row.original.id}
    //             onRefresh={() => {
    //                 window.dispatchEvent(
    //                     new CustomEvent("refreshLuckyDrawTable")
    //                 );
    //             }}
    //         />
    //     ),
    //     size: 200
    // }
];
