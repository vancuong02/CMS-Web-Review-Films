"use client";

import luckyDrawService from "@/services/lucky-draw.service";
import { IPoolLuckyDraw } from "@/types/lucky-draw.type";
import { useQueryState } from "nuqs";
import { useCallback, useEffect, useState } from "react";
import { columns } from "../components/lucky-draw-pool-tables/columns";
import { LuckyDrawPoolTable } from "../components/lucky-draw-pool-tables";
import { useParams } from "next/navigation";

type PoolLuckyDrawPage = {};

type Filters = {
    pageSize: number;
    pageIndex: number;
    type?: string;
    status?: number;
    name?: string;
};

export default function PoolLuckyDrawPage({}: PoolLuckyDrawPage) {
    const params = useParams();
    const id = Number(params.id);

    const [pageSize] = useQueryState("pageSize", {
        defaultValue: "50",
        history: "push"
    });

    const [pageIndex] = useQueryState("pageIndex", {
        defaultValue: "1",
        history: "push"
    });

    const [typeFilter] = useQueryState("type", {
        history: "push"
    });

    const [statusFilter] = useQueryState("status", {
        history: "push"
    });

    const [nameFilter] = useQueryState("name", {
        history: "push"
    });

    const [poolLuckyDraws, setPoolLuckyDraws] = useState<IPoolLuckyDraw[]>([]);
    const [totalPoolLuckyDraws, setTotalPoolLuckyDraws] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    const fetchLuckyDrawPools = useCallback(async () => {
        try {
            setIsLoading(true);

            const filters: Filters = {
                pageSize: Number(pageSize),
                pageIndex: Number(pageIndex)
            };

            if (typeFilter) {
                filters.type = String(typeFilter);
            }

            if (statusFilter) {
                filters.status = Number(statusFilter);
            }

            if (nameFilter) {
                filters.name = String(nameFilter);
            }

            const response = await luckyDrawService.getPoolLuckyDraw(
                Number(id),
                filters
            );
            setPoolLuckyDraws(response.data);
            setTotalPoolLuckyDraws(response.totalRecords);
        } catch (error) {
            setPoolLuckyDraws([]);
            setTotalPoolLuckyDraws(0);
        } finally {
            setIsLoading(false);
        }
    }, [pageSize, pageIndex, typeFilter, statusFilter, nameFilter, id]);

    useEffect(() => {
        fetchLuckyDrawPools();
    }, [fetchLuckyDrawPools]);

    return (
        <LuckyDrawPoolTable
            data={poolLuckyDraws}
            totalItems={totalPoolLuckyDraws}
            pageIndex={Number(pageIndex)}
            pageSize={Number(pageSize)}
            isLoading={isLoading}
            columns={columns(
                Number(pageIndex),
                Number(pageSize),
                fetchLuckyDrawPools,
                id
            )}
            fetchLuckyDrawPools={fetchLuckyDrawPools}
            onReload={fetchLuckyDrawPools}
        />
    );
}
