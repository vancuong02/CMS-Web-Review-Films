"use client";

import { useEffect, useState } from "react";
import { notFound, useParams, useRouter } from "next/navigation";
import { IPoolLuckyDraw, ICodePoolLuckyDraw } from "@/types/lucky-draw.type";
import luckyDrawService from "@/services/lucky-draw.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useQueryState } from "nuqs";
import { toast } from "sonner";
import { ConfigCodeTable } from "@/features/lucky-event/lucky-draw/components/lucky-draw-pool-tables/config-code-table";
import { configCodeColumns } from "@/features/lucky-event/lucky-draw/components/lucky-draw-pool-tables/config-code-columns";
import { Skeleton } from "@/components/ui/skeleton";

export default function PoolDetailPage() {
    const params = useParams();
    const router = useRouter();
    const poolId = Number(params.poolId);
    const [pool, setPool] = useState<IPoolLuckyDraw | null>(null);
    const [codes, setCodes] = useState<ICodePoolLuckyDraw[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingCodes, setIsLoadingCodes] = useState(true);
    const [totalCodes, setTotalCodes] = useState(0);

    const [pageSize] = useQueryState("pageSize", {
        defaultValue: "50",
        history: "push"
    });

    const [pageIndex] = useQueryState("pageIndex", {
        defaultValue: "1",
        history: "push"
    });

    const [phoneNumberFilter] = useQueryState("phoneNumber", {
        defaultValue: "",
        history: "push"
    });

    const [codeFilter] = useQueryState("code", {
        defaultValue: "",
        history: "push"
    });

    const fetchPoolDetail = async () => {
        try {
            setIsLoading(true);
            const response =
                await luckyDrawService.getPoolLuckyDrawById(poolId);
            setPool(response);
        } catch (error) {
        } finally {
            setIsLoading(false);
        }
    };

    const fetchCodes = async () => {
        try {
            setIsLoadingCodes(true);
            const response: any =
                await luckyDrawService.getCodePoolLuckyDrawDetail({
                    pageSize: Number(pageSize),
                    pageIndex: Number(pageIndex),
                    poolId: poolId,
                    phoneNumber: phoneNumberFilter,
                    code: codeFilter
                });
            setCodes(response.data);
            setTotalCodes(response.totalRecords);
        } catch (error) {
        } finally {
            setIsLoadingCodes(false);
        }
    };

    const handleDraw = async () => {
        try {
            await luckyDrawService.resultLuckyDraw(poolId);
            toast.success("Draw successful!");
            fetchCodes();
        } catch (error: any) {
            toast.error(error.message || "Draw failed!");
        }
    };

    useEffect(() => {
        fetchPoolDetail();
    }, [poolId]);

    useEffect(() => {
        fetchCodes();
    }, [poolId, pageSize, pageIndex, phoneNumberFilter, codeFilter]);

    useEffect(() => {
        const handleRefresh = () => {
            fetchCodes();
        };
        window.addEventListener("refreshLuckyDrawTable", handleRefresh);
        return () => {
            window.removeEventListener("refreshLuckyDrawTable", handleRefresh);
        };
    }, [poolId, pageSize, pageIndex, phoneNumberFilter, codeFilter]);

    function DetailCodeSkeleton() {
        return (
            <div className='space-y-6 p-6'>
                {/* Page Header Skeleton */}
                <div className='flex items-center gap-4'>
                    <Skeleton className='h-10 w-10 rounded-md' />
                    <Skeleton className='h-8 w-32' />
                </div>

                <div className='grid gap-6'>
                    {/* Code List Card Skeleton */}
                    <Card>
                        <CardHeader>
                            <div className='flex items-center justify-between gap-2'>
                                <Skeleton className='h-6 w-24' />
                                <Skeleton className='h-9 w-20' />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className='relative flex min-h-[calc(75vh-240px)] flex-1 overflow-auto'>
                                <div className='w-full space-y-4'>
                                    {/* Table header skeleton */}
                                    <div className='flex items-center justify-between'>
                                        <div className='flex gap-2'>
                                            <Skeleton className='h-8 w-24' />
                                            <Skeleton className='h-8 w-32' />
                                        </div>
                                        <Skeleton className='h-8 w-20' />
                                    </div>

                                    {/* Table rows skeleton */}
                                    {Array.from({ length: 10 }).map(
                                        (_, index) => (
                                            <div
                                                key={index}
                                                className='flex items-center justify-between border-b py-3'
                                            >
                                                <div className='flex items-center gap-4'>
                                                    <Skeleton className='h-4 w-4' />
                                                    <Skeleton className='h-6 w-32' />
                                                    <Skeleton className='h-6 w-24' />
                                                    <Skeleton className='h-6 w-20' />
                                                </div>
                                                <div className='flex gap-2'>
                                                    <Skeleton className='h-8 w-8' />
                                                    <Skeleton className='h-8 w-8' />
                                                </div>
                                            </div>
                                        )
                                    )}

                                    {/* Pagination skeleton */}
                                    <div className='flex items-center justify-between pt-4'>
                                        <Skeleton className='h-8 w-32' />
                                        <div className='flex items-center gap-2'>
                                            <Skeleton className='h-8 w-8' />
                                            <Skeleton className='h-8 w-8' />
                                            <Skeleton className='h-8 w-8' />
                                            <Skeleton className='h-8 w-8' />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }
    if (isLoading) {
        return <DetailCodeSkeleton />;
    }

    if (!pool) {
        return notFound();
    }

    return (
        <div className='space-y-6 p-6'>
            <div className='flex items-center gap-4'>
                <Button
                    variant='ghost'
                    size='icon'
                    onClick={() => router.back()}
                >
                    <ArrowLeft className='h-4 w-4' />
                </Button>
                <h1 className='text-2xl font-bold'>Config Winner</h1>
            </div>

            <div className='grid gap-6'>
                <Card>
                    <CardHeader>
                        <div className='flex items-center justify-between gap-2'>
                            <CardTitle>Config Winner</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className='relative flex min-h-[calc(75vh-240px)] flex-1 overflow-auto'>
                            <ConfigCodeTable
                                data={codes}
                                totalItems={totalCodes}
                                isLoading={isLoadingCodes}
                                pageIndex={Number(pageIndex)}
                                pageSize={Number(pageSize)}
                                onReload={fetchCodes}
                                columns={configCodeColumns(
                                    Number(pageIndex),
                                    Number(pageSize)
                                )}
                            />
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
