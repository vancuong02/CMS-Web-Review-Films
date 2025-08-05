"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { toast } from "sonner";
import { useQueryState } from "nuqs";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import luckyDrawService from "@/services/lucky-draw.service";
import luckySpinService from "@/services/lucky-spin.service";
import { ILuckyDraw } from "@/types/lucky-draw.type";
import { ILuckySpin } from "@/types/lucky-spin.type";
import { RewardsTable } from "./rewards-table";
import { getSpinColumns, getDrawColumns } from "./rewards-table/columns";
import { getDefaultDateFilterValue } from "@/components/ui/table/data-table-date-filter";
import ProtectedRole from "@/components/ProtectedRole";
import { PERMISSIONS } from "@/config/permissions";

interface CustomerRewardsTabProps {
    customerId: number;
    isActive: boolean;
}

interface FiltersSpin {
    pageSize: number;
    pageIndex: number;
    userId: number;
    status?: string;
    prizeType?: string;
    fromDate?: string;
    toDate?: string;
}

interface FiltersDraw {
    pageSize: number;
    pageIndex: number;
    userId: number;
    code?: string;
    rewardStatus?: number;
    fromDate?: string;
    toDate?: string;
}

function formatDateTime(date: number | string, forceEndOfDay = false) {
    const d = new Date(Number(date));
    if (forceEndOfDay) {
        d.setHours(23, 59, 59, 0);
    }
    const pad = (n: number) => n.toString().padStart(2, "0");
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export default function CustomerRewardsTab({
    customerId,
    isActive
}: CustomerRewardsTabProps) {
    const [activeSection, setActiveSection] = useState("spins");
    const [spinRewards, setSpinRewards] = useState<ILuckySpin[]>([]);
    const [drawRewards, setDrawRewards] = useState<ILuckyDraw[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [totalSpinRewards, setTotalSpinRewards] = useState(0);
    const [totalDrawRewards, setTotalDrawRewards] = useState(0);

    const defaultFromDate = String(getDefaultDateFilterValue("fromDate"));
    const defaultToDate = String(getDefaultDateFilterValue("toDate"));

    const [fromDateFilter] = useQueryState("fromDate", {
        defaultValue: defaultFromDate,
        history: "push"
    });
    const [toDateFilter] = useQueryState("toDate", {
        defaultValue: defaultToDate,
        history: "push"
    });

    const [pageSize] = useQueryState("pageSize", {
        defaultValue: "50",
        history: "push"
    });

    const [pageIndex] = useQueryState("pageIndex", {
        defaultValue: "1",
        history: "push"
    });

    const [codeFilter] = useQueryState("code", {
        history: "push"
    });

    const [rewardStatusFilter] = useQueryState("rewardStatus", {
        history: "push"
    });

    const [statusFilter] = useQueryState("status", {
        history: "push"
    });

    const [prizeTypeFilter] = useQueryState("prizeType", {
        history: "push"
    });

    const tableRef = useRef<any>(null);

    const fetchData = useCallback(async () => {
        try {
            setIsLoading(true);

            if (activeSection === "spins") {
                const filtersSpin: FiltersSpin = {
                    pageSize: Number(pageSize),
                    pageIndex: Number(pageIndex),
                    userId: customerId
                };

                if (statusFilter) {
                    filtersSpin.status = String(statusFilter);
                }

                if (prizeTypeFilter) {
                    filtersSpin.prizeType = String(prizeTypeFilter);
                }

                if (fromDateFilter) {
                    filtersSpin.fromDate = formatDateTime(fromDateFilter);
                }

                if (toDateFilter) {
                    filtersSpin.toDate = formatDateTime(toDateFilter, true);
                }

                const spinData =
                    await luckySpinService.getLuckySpinsResultByCustomerId(
                        filtersSpin
                    );
                setSpinRewards(spinData.data);
                setTotalSpinRewards(spinData.totalRecords);
            } else {
                const filtersDraw: FiltersDraw = {
                    pageSize: Number(pageSize),
                    pageIndex: Number(pageIndex),
                    userId: customerId
                };

                if (codeFilter) {
                    filtersDraw.code = String(codeFilter);
                }

                if (rewardStatusFilter) {
                    filtersDraw.rewardStatus =
                        rewardStatusFilter[0] === "1" ? 1 : 0;
                }

                if (fromDateFilter) {
                    filtersDraw.fromDate = formatDateTime(fromDateFilter);
                }

                if (toDateFilter) {
                    filtersDraw.toDate = formatDateTime(toDateFilter, true);
                }

                const drawData =
                    await luckyDrawService.getLuckyDrawsResultByCustomerId(
                        filtersDraw
                    );
                setDrawRewards(drawData.data);
                setTotalDrawRewards(drawData.totalRecords);
            }
        } catch (error) {
            toast.error("Failed to load rewards");
            setSpinRewards([]);
            setTotalSpinRewards(0);
            setDrawRewards([]);
            setTotalDrawRewards(0);
        } finally {
            setIsLoading(false);
        }
    }, [
        pageSize,
        pageIndex,
        customerId,
        statusFilter,
        prizeTypeFilter,
        fromDateFilter,
        toDateFilter,
        codeFilter,
        rewardStatusFilter,
        activeSection
    ]);

    useEffect(() => {
        if (!isActive) return;
        // Chỉ fetch khi fromDateFilter và toDateFilter đã có trên URL
        const params = new URLSearchParams(window.location.search);
        const urlFromDate = params.get("fromDate");
        const urlToDate = params.get("toDate");
        if (urlFromDate && urlToDate) {
            fetchData();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fetchData, fromDateFilter, toDateFilter]);

    useEffect(() => {
        if (!isActive) return;
        // Chủ động set filter value cho table khi vào trang
        if (tableRef.current) {
            const table = tableRef.current;
            if (!table.getColumn("fromDate")?.getFilterValue()) {
                table
                    .getColumn("fromDate")
                    ?.setFilterValue(getDefaultDateFilterValue("fromDate"));
            }
            if (!table.getColumn("toDate")?.getFilterValue()) {
                table
                    .getColumn("toDate")
                    ?.setFilterValue(getDefaultDateFilterValue("toDate"));
            }
        }
    }, [isActive]);

    return (
        <div className='relative flex h-[calc(100vh-240px)] min-h-[500px] flex-1 flex-col space-y-4 overflow-auto'>
            <Tabs value={activeSection} onValueChange={setActiveSection}>
                <TabsList className='grid w-full grid-cols-2'>
                    <TabsTrigger value='spins'>Spins</TabsTrigger>
                    <TabsTrigger value='draws'>Draws</TabsTrigger>
                </TabsList>
                <TabsContent value='spins'>
                    <ProtectedRole
                        id={PERMISSIONS.Customers.roles.customerRewardSpins}
                    >
                        <RewardsTable
                            data={spinRewards}
                            totalItems={totalSpinRewards}
                            pageIndex={Number(pageIndex)}
                            pageSize={Number(pageSize)}
                            isLoading={isLoading}
                            columns={
                                getSpinColumns(
                                    Number(pageIndex),
                                    Number(pageSize)
                                ) as any
                            }
                            onReload={fetchData}
                        />
                    </ProtectedRole>
                </TabsContent>

                <TabsContent value='draws'>
                    <ProtectedRole
                        id={PERMISSIONS.Customers.roles.customerRewardDraw}
                    >
                        <RewardsTable
                            data={drawRewards}
                            totalItems={totalDrawRewards}
                            pageIndex={Number(pageIndex)}
                            pageSize={Number(pageSize)}
                            isLoading={isLoading}
                            columns={
                                getDrawColumns(
                                    Number(pageIndex),
                                    Number(pageSize)
                                ) as any
                            }
                            onReload={fetchData}
                        />
                    </ProtectedRole>
                </TabsContent>
            </Tabs>
        </div>
    );
}
