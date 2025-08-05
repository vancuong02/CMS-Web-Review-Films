"use client";

import { useQueryState } from "nuqs";
import { useCallback, useEffect, useState } from "react";
import { LuckySpinTable } from ".";
import { columns } from "./columns";
import luckySpinService from "@/services/lucky-spin.service";
import { ILuckySpinList } from "@/types/lucky-spin.type";

export interface WebPageOption {
    label: string;
    value: string;
}

export default function LuckySpinListTable() {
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

    const [data, setData] = useState<ILuckySpinList[]>([]);
    const [totalRecord, setTotalRecord] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const filters = {
                pageSize: Number(pageSize),
                pageIndex: Number(pageIndex),
                ...(statusFilter && {
                    status: Array.isArray(statusFilter)
                        ? statusFilter[0]
                        : statusFilter
                })
            };

            const response = await luckySpinService.getLuckySpin(filters);
            setData(response.data);
            setTotalRecord(response.totalRecords);
        } catch (error) {
            setData([]);
            setTotalRecord(0);
        } finally {
            setIsLoading(false);
        }
    }, [pageSize, pageIndex, statusFilter]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    return (
        <div className='relative flex min-h-[calc(100vh-240px)] flex-1 overflow-auto'>
            <LuckySpinTable
                data={data}
                totalItems={totalRecord}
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
    );
}
