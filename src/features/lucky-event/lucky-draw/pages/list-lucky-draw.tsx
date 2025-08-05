"use client";

import luckyDrawService from "@/services/lucky-draw.service";
import { ILuckyDrawRes } from "@/types/lucky-draw.type";
import { useQueryState } from "nuqs";
import { useCallback, useEffect, useState } from "react";
import { LuckyDrawItemTable } from "../components/lucky-draw-item-tables";
import { columns } from "../components/lucky-draw-item-tables/columns";
import { TabsContent } from "@/components/ui/tabs";

type LuckyDrawListingPage = {};

type Filters = {
    pageSize: number;
    pageIndex: number;
    name?: string;
    status?: number;
};

export default function ListLuckyDrawPage({}: LuckyDrawListingPage) {
    const [pageSize] = useQueryState("pageSize", {
        defaultValue: "50",
        history: "push"
    });

    const [pageIndex] = useQueryState("pageIndex", {
        defaultValue: "1",
        history: "push"
    });

    const [nameFilter] = useQueryState("name", {
        history: "push"
    });

    const [statusFilter] = useQueryState("status", {
        history: "push"
    });

    const [luckyDraws, setLuckyDraws] = useState<ILuckyDrawRes[]>([]);
    const [totalLuckyDraws, setTotalLuckyDraws] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    const fetchData = useCallback(async () => {
        try {
            setIsLoading(true);

            const filters: Filters = {
                pageSize: Number(pageSize),
                pageIndex: Number(pageIndex)
            };

            if (nameFilter) {
                filters.name = String(nameFilter);
            }

            if (statusFilter) {
                filters.status = Number(statusFilter);
            }

            const response = await luckyDrawService.getLuckyDraws(filters);
            setLuckyDraws(response.data);
            setTotalLuckyDraws(response.totalRecords);
        } catch (error) {
            setLuckyDraws([]);
            setTotalLuckyDraws(0);
        } finally {
            setIsLoading(false);
        }
    }, [pageSize, pageIndex, nameFilter, statusFilter]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    return (
        <TabsContent value='list'>
            <div className='relative flex min-h-[calc(100vh-240px)] flex-1 overflow-auto'>
                <LuckyDrawItemTable
                    data={luckyDraws}
                    totalItems={totalLuckyDraws}
                    pageIndex={Number(pageIndex)}
                    pageSize={Number(pageSize)}
                    isLoading={isLoading}
                    columns={columns(
                        Number(pageIndex),
                        Number(pageSize),
                        fetchData
                    )}
                    onReload={fetchData}
                />
            </div>
        </TabsContent>
    );
}
