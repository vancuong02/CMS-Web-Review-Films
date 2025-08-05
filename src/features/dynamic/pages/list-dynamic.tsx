"use client";

import { useQueryState } from "nuqs";
import { useCallback, useEffect, useState } from "react";
import { IDynamic } from "@/types/dynamic.type";
import dynamicService from "@/services/dynamic.service";
import { DynamicTable } from "../components";
import { dynamicColumns } from "../components/dynamic-item-tables/columns";

type DynamicListingPage = {};

export default function DynamicListingPage({}: DynamicListingPage) {
    const [languageCode] = useQueryState("languageCode", {
        defaultValue: "en",
        history: "push",
        parse: (value) => value || "en"
    });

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

    const [dynamic, setDynamic] = useState<IDynamic[]>([]);
    const [totalDynamic, setTotalDynamic] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    const fetchData = useCallback(async () => {
        try {
            setIsLoading(true);
            const filters = {
                languageCode: languageCode || "en",
                pageSize: Number(pageSize),
                pageIndex: Number(pageIndex) - 1,
                name: nameFilter
            };
            const response = await dynamicService.getDynamic(filters);
            setDynamic(response.data);
            setTotalDynamic(response.totalRecords);
        } catch (error) {
            setDynamic([]);
            setTotalDynamic(0);
        } finally {
            setIsLoading(false);
        }
    }, [pageSize, pageIndex, languageCode, nameFilter]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    return (
        <DynamicTable
            data={dynamic}
            totalItems={totalDynamic}
            pageIndex={Number(pageIndex)}
            pageSize={Number(pageSize)}
            isLoading={isLoading}
            columns={dynamicColumns(
                Number(pageIndex),
                Number(pageSize),
                fetchData
            )}
            fetchData={fetchData}
        />
    );
}
