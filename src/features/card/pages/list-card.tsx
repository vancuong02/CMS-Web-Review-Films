"use client";

import { useQueryState } from "nuqs";
import { useCallback, useEffect, useState } from "react";
import cardService from "@/services/card.service";
import { ICardRes, ICardSpendRes } from "@/types/card.type";
import { toast } from "sonner";
import { CardTable } from "../components/card-item-tables";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRouter, useSearchParams } from "next/navigation";
import {
    columnsUnused,
    columnsUsed
} from "../components/card-item-tables/columns";
import ProtectedRole from "@/components/ProtectedRole";
import { PERMISSIONS } from "@/config/permissions";

type CardListingPage = {};

interface Filters {
    pageSize: number;
    pageIndex: number;
    status?: number;
    denominationId?: number;
    cardNumber?: string;
    cardSerial?: string;
}

interface FiltersUsed {
    pageSize: number;
    pageIndex: number;
    cardNumber?: string;
    phoneNumber?: string;
}

export interface DenominationOption {
    label: string;
    value: string;
}

export default function CardListingPage({}: CardListingPage) {
    const [pageSize] = useQueryState("pageSize", {
        defaultValue: "50",
        history: "push"
    });

    const [pageIndex] = useQueryState("pageIndex", {
        defaultValue: "1",
        history: "push"
    });

    const [statusFilter] = useQueryState("status", {
        defaultValue: "",
        history: "push"
    });

    const [denominationIdFilter] = useQueryState("denominationId", {
        history: "push"
    });

    const [cardNumberFilter] = useQueryState("cardNumber", {
        history: "push"
    });

    const [cardSerialFilter] = useQueryState("cardSerial", {
        history: "push"
    });

    const [phoneNumberFilter] = useQueryState("phoneNumber", {
        history: "push"
    });

    // Separate states for each tab
    const [unusedCards, setUnusedCards] = useState<ICardRes[]>([]);
    const [usedCards, setUsedCards] = useState<ICardSpendRes[]>([]);
    const [totalUnusedCards, setTotalUnusedCards] = useState(0);
    const [totalUsedCards, setTotalUsedCards] = useState(0);
    const [isLoadingUnused, setIsLoadingUnused] = useState(false);
    const [isLoadingUsed, setIsLoadingUsed] = useState(false);
    const [denominationOptions, setDenominationOptions] = useState<any[]>([]);

    const router = useRouter();
    const searchParams = useSearchParams();
    const tab = searchParams.get("tab") || "unused";

    const handleTabChange = (value: string) => {
        const newParams = new URLSearchParams();
        newParams.set("tab", value);
        router.push(`?${newParams.toString()}`);
    };

    const fetchUnusedCards = useCallback(async () => {
        try {
            setIsLoadingUnused(true);

            const filters: Filters = {
                pageSize: Number(pageSize),
                pageIndex: Number(pageIndex)
            };

            if (statusFilter) {
                filters.status = Number(statusFilter);
            }

            if (denominationIdFilter) {
                filters.denominationId = Number(denominationIdFilter);
            }

            if (cardNumberFilter) {
                filters.cardNumber = cardNumberFilter;
            }

            if (cardSerialFilter) {
                filters.cardSerial = cardSerialFilter;
            }

            const res = await cardService.getListCard(filters);

            if (res?.data) {
                setUnusedCards(res.data);
                setTotalUnusedCards(res.totalRecords);
            } else {
                throw new Error("Invalid response format");
            }
        } catch (error: any) {
            toast.error(error?.message || "Failed to load unused cards");
            setUnusedCards([]);
            setTotalUnusedCards(0);
        } finally {
            setIsLoadingUnused(false);
        }
    }, [
        pageSize,
        pageIndex,
        statusFilter,
        denominationIdFilter,
        cardNumberFilter,
        cardSerialFilter
    ]);

    const fetchUsedCards = useCallback(async () => {
        try {
            setIsLoadingUsed(true);

            const filters: FiltersUsed = {
                pageSize: Number(pageSize),
                pageIndex: Number(pageIndex)
            };

            if (cardNumberFilter) {
                filters.cardNumber = cardNumberFilter;
            }

            if (phoneNumberFilter) {
                filters.phoneNumber = phoneNumberFilter;
            }

            const res = await cardService.getListCardSpend(filters);

            if (res?.data) {
                setUsedCards(res.data);
                setTotalUsedCards(res.totalRecords);
            } else {
                throw new Error("Invalid response format");
            }
        } catch (error: any) {
            toast.error(error?.message || "Failed to load used cards");
            setUsedCards([]);
            setTotalUsedCards(0);
        } finally {
            setIsLoadingUsed(false);
        }
    }, [pageSize, pageIndex, cardNumberFilter, phoneNumberFilter]);

    const fetchDenomination = async () => {
        try {
            const data = await cardService.getCards();
            const options = data.map((denomination) => ({
                label: denomination.name,
                value: denomination.id.toString()
            }));
            setDenominationOptions(options);
        } catch (error) {}
    };

    useEffect(() => {
        if (tab === "unused") {
            fetchDenomination();
            fetchUnusedCards();
        } else if (tab === "used") {
            fetchUsedCards();
        }
    }, [tab, fetchUnusedCards, fetchUsedCards]);

    return (
        <div className='space-y-4'>
            <Tabs
                value={tab}
                onValueChange={handleTabChange}
                className='w-full'
            >
                <div className='flex items-center justify-between'>
                    <TabsList className='flex h-10 rounded-lg p-1 md:w-fit'>
                        <TabsTrigger
                            value='unused'
                            className='flex items-center gap-2'
                        >
                            Unused Cards
                        </TabsTrigger>
                        <TabsTrigger
                            value='used'
                            className='flex items-center gap-2'
                        >
                            Used Cards
                        </TabsTrigger>
                    </TabsList>
                </div>

                <ProtectedRole
                    id={PERMISSIONS.CardManagement.roles.viewUnusedCard}
                >
                    {tab === "unused" && (
                        <TabsContent value='unused' className='space-y-4'>
                            <div className='relative flex min-h-[calc(100vh-240px)] flex-1 overflow-auto'>
                                <CardTable
                                    data={unusedCards}
                                    totalItems={totalUnusedCards}
                                    pageIndex={Number(pageIndex)}
                                    pageSize={Number(pageSize)}
                                    isLoading={isLoadingUnused}
                                    columns={columnsUnused(
                                        Number(pageIndex),
                                        Number(pageSize),
                                        denominationOptions,
                                        fetchUnusedCards,
                                        tab
                                    )}
                                    onReload={fetchUnusedCards}
                                />
                            </div>
                        </TabsContent>
                    )}
                </ProtectedRole>

                <ProtectedRole
                    id={PERMISSIONS.CardManagement.roles.viewUseCard}
                >
                    {tab === "used" && (
                        <TabsContent value='used' className='space-y-4'>
                            <div className='relative flex min-h-[calc(100vh-240px)] flex-1 overflow-auto'>
                                <CardTable
                                    data={usedCards}
                                    totalItems={totalUsedCards}
                                    pageIndex={Number(pageIndex)}
                                    pageSize={Number(pageSize)}
                                    isLoading={isLoadingUsed}
                                    columns={columnsUsed(
                                        Number(pageIndex),
                                        Number(pageSize)
                                    )}
                                    onReload={fetchUsedCards}
                                />
                            </div>
                        </TabsContent>
                    )}
                </ProtectedRole>
            </Tabs>
        </div>
    );
}
