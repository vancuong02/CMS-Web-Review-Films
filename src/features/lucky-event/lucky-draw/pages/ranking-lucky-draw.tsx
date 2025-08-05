"use client";

import luckyDrawService from "@/services/lucky-draw.service";
import { IRankingLuckyDraw } from "@/types/lucky-draw.type";
import { useQueryState } from "nuqs";
import { useCallback, useEffect, useState } from "react";
import { columns } from "../components/lucky-draw-rank-tables/columns";
import { LuckyDrawRankTable } from "../components/lucky-draw-rank-tables";
import { useParams } from "next/navigation";

type RankingLuckyDrawPage = {};

export default function RankingLuckyDrawPage({}: RankingLuckyDrawPage) {
    const params = useParams();
    const id = Number(params.eventId);

    const [typeFilter] = useQueryState("type", {
        history: "push"
    });

    const [nameFilter] = useQueryState("name", {
        history: "push"
    });

    const [rankingLuckyDraws, setRankingLuckyDraws] = useState<
        IRankingLuckyDraw[]
    >([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchDataRanking = useCallback(async () => {
        try {
            setIsLoading(true);

            const filters: any = {};
            if (typeFilter) {
                filters.type = String(typeFilter);
            }
            if (nameFilter) {
                filters.name = String(nameFilter);
            }
            const response: any = await luckyDrawService.getRankingLuckyDraw(
                id,
                filters
            );
            setRankingLuckyDraws(response);
        } catch (error) {
            setRankingLuckyDraws([]);
        } finally {
            setIsLoading(false);
        }
    }, [typeFilter, nameFilter, id]);

    useEffect(() => {
        fetchDataRanking();
    }, [fetchDataRanking]);

    return (
        <LuckyDrawRankTable
            data={rankingLuckyDraws || []}
            columns={columns(fetchDataRanking) || []}
            isLoading={isLoading}
            fetchDataRanking={fetchDataRanking}
            onReload={fetchDataRanking}
        />
    );
}
