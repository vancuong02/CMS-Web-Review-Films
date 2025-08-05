"use client";

import { useEffect, useState } from "react";
import { notFound, useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useQueryState } from "nuqs";
import { toast } from "sonner";
import { ArrowLeft, Settings, Target } from "lucide-react";

import { IPoolLuckyDraw, ICodePoolLuckyDraw } from "@/types/lucky-draw.type";
import luckyDrawService, {
    IResultLuckyDraw
} from "@/services/lucky-draw.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { CodeTable } from "../components/lucky-draw-pool-tables/code-table";
import { codeColumns } from "../components/lucky-draw-pool-tables/code-columns";
import BeautifulLotteryLoading from "../components/BeautifulLotteryLoading";
import WinnerDialog from "../components/WinnerDialog";
import ConfigWinnerDialog from "../components/ConfigWinnerDialog";
import { PERMISSIONS } from "@/config/permissions";
import ProtectedRole from "@/components/ProtectedRole";

// Constants
const DEFAULT_PAGE_SIZE = "50";
const DEFAULT_PAGE_INDEX = "1";
const DEFAULT_USERNAME_FILTER = "";
const DEFAULT_CODE_FILTER = "";

// Types
interface QueryParams {
    pageSize: string;
    pageIndex: string;
    phoneNumber: string;
    code: string;
}

export default function PoolDetailPage() {
    const params = useParams();
    const periodId = params.id as string;
    const poolId = Number(params.poolId);

    // State management
    const [pool, setPool] = useState<IPoolLuckyDraw | null>(null);
    const [codes, setCodes] = useState<ICodePoolLuckyDraw[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingCodes, setIsLoadingCodes] = useState(true);
    const [isDrawing, setIsDrawing] = useState(false);
    const [totalCodes, setTotalCodes] = useState(0);
    const [showConfigWinnerDialog, setShowConfigWinnerDialog] = useState(false);
    // Winner dialog state
    const [showWinnerDialog, setShowWinnerDialog] = useState(false);
    const [winners, setWinners] = useState<IResultLuckyDraw[]>([]);
    const [drawUuid, setDrawUuid] = useState("");

    // Query parameters
    const [pageSize] = useQueryState("pageSize", {
        defaultValue: DEFAULT_PAGE_SIZE,
        history: "push"
    });

    const [pageIndex] = useQueryState("pageIndex", {
        defaultValue: DEFAULT_PAGE_INDEX,
        history: "push"
    });

    const [phoneNumberFilter] = useQueryState("phoneNumber", {
        defaultValue: DEFAULT_USERNAME_FILTER,
        history: "push"
    });

    const [codeFilter] = useQueryState("code", {
        defaultValue: DEFAULT_CODE_FILTER,
        history: "push"
    });

    // API functions
    const fetchPoolDetail = async () => {
        try {
            setIsLoading(true);
            const response =
                await luckyDrawService.getPoolLuckyDrawById(poolId);
            setPool(response);
        } catch (error) {
            console.error("Error fetching pool detail:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchCodes = async () => {
        try {
            setIsLoadingCodes(true);
            const response: any = await luckyDrawService.getCodePoolLuckyDraw({
                pageSize: Number(pageSize),
                pageIndex: Number(pageIndex),
                poolId,
                phoneNumber: phoneNumberFilter,
                code: codeFilter
            });
            setCodes(response.data);
            setTotalCodes(response.totalRecords);
        } catch (error) {
            console.error("Error fetching codes:", error);
        } finally {
            setIsLoadingCodes(false);
        }
    };

    const handleDraw = async () => {
        try {
            setIsDrawing(true);
            const res = await luckyDrawService.resultLuckyDraw(poolId);

            // Set winners data and show dialog
            setWinners(res.results);
            setDrawUuid(res.uuid);
            setShowWinnerDialog(true);
        } catch (error: any) {
            toast.error(error.message || "Draw failed!");
        } finally {
            setIsDrawing(false);
        }
    };

    const handleWinnerDialogClose = () => {
        setShowWinnerDialog(false);
        setWinners([]);
        setDrawUuid("");
    };

    const handleWinnerSaveSuccess = () => {
        fetchCodes(); // Refresh the code list
        fetchPoolDetail();
        // toast.success("Quay thưởng thành công!");
    };

    // Effects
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

    // Loading skeleton component
    function DetailCodeSkeleton() {
        return (
            <div className='space-y-6 p-6'>
                {/* Page Header Skeleton */}
                <div className='flex items-center gap-4'>
                    <Skeleton className='h-10 w-10 rounded-md' />
                    <Skeleton className='h-8 w-32' />
                </div>

                <div className='grid gap-6'>
                    {/* Pool Information Card Skeleton */}
                    <Card>
                        <CardHeader className='flex items-center justify-between'>
                            <Skeleton className='h-6 w-40' />
                        </CardHeader>
                        <CardContent>
                            <div className='-mt-10 grid grid-cols-2 gap-4'>
                                <div className=''></div>
                                <div className='flex items-center gap-2'>
                                    <Skeleton className='h-9 w-32' />
                                </div>
                                {Array.from({ length: 6 }).map((_, index) => (
                                    <div key={index}>
                                        <Skeleton className='mb-2 h-4 w-20' />
                                        <Skeleton className='h-6 w-32' />
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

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

    // Loading states
    if (isLoading) {
        return <DetailCodeSkeleton />;
    }

    if (!pool) {
        return notFound();
    }

    return (
        <div className='space-y-6 p-6'>
            {isDrawing && <BeautifulLotteryLoading />}

            <PageHeader
                periodId={periodId}
                onConfigWinner={() => setShowConfigWinnerDialog(true)}
            />

            <div className='grid gap-6'>
                <PoolInformationCard
                    pool={pool}
                    onConfigWinner={() => setShowConfigWinnerDialog(true)}
                />
                <CodeListCard
                    pool={pool}
                    codes={codes}
                    totalCodes={totalCodes}
                    isLoadingCodes={isLoadingCodes}
                    pageIndex={Number(pageIndex)}
                    pageSize={Number(pageSize)}
                    onDraw={handleDraw}
                    onReload={fetchCodes}
                />
            </div>

            <WinnerDialog
                open={showWinnerDialog}
                onClose={handleWinnerDialogClose}
                winners={winners}
                uuid={drawUuid}
                onSuccess={handleWinnerSaveSuccess}
            />

            <ConfigWinnerDialog
                open={showConfigWinnerDialog}
                onClose={() => setShowConfigWinnerDialog(false)}
                id={poolId}
            />
        </div>
    );
}

function PageHeader({
    periodId,
    onConfigWinner
}: {
    periodId: string;
    onConfigWinner: () => void;
}) {
    return (
        <div className='flex items-center gap-4'>
            <Link
                href={`/lucky-event-management/lucky-draw/list-pool/${periodId}`}
            >
                <Button variant='ghost' size='icon'>
                    <ArrowLeft className='h-4 w-4' />
                </Button>
            </Link>
            <h1 className='text-2xl font-bold'>Pool Detail</h1>
        </div>
    );
}

function PoolInformationCard({
    pool,
    onConfigWinner
}: {
    pool: IPoolLuckyDraw;
    onConfigWinner: () => void;
}) {
    const getPoolName = () => {
        return (
            pool.labels?.find((item) => item.languageCode === "en")?.name ||
            "N/A"
        );
    };

    const getStatusBadge = () => {
        const isCompleted = pool.status === 1;
        return (
            <Badge
                variant={isCompleted ? "success" : "destructive"}
                className={cn(
                    "mt-1",
                    isCompleted
                        ? "bg-green-500 text-white"
                        : "bg-red-500 text-white"
                )}
            >
                {isCompleted ? "COMPLETED" : "PENDING"}
            </Badge>
        );
    };

    const getTypeBadge = () => {
        const isWeekType = pool.type === "WEEK";
        return (
            <Badge
                variant={isWeekType ? "success" : "destructive"}
                className='mt-1'
            >
                {pool.type}
            </Badge>
        );
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("vi-VN");
    };

    const router = useRouter();

    return (
        <Card>
            <CardHeader className='flex items-center justify-between'>
                <CardTitle>Pool Information</CardTitle>
            </CardHeader>
            <CardContent>
                <div className='-mt-10 grid grid-cols-2 gap-4'>
                    <div className=''></div>
                    <ProtectedRole
                        id={PERMISSIONS.LuckyDraw.roles.configPoolDetail}
                    >
                        {pool.status === 0 && (
                            <div className='flex items-center gap-2'>
                                <Button
                                    variant='outline'
                                    size='sm'
                                    onClick={() =>
                                        router.push(
                                            `/lucky-event-management/lucky-draw/detail-code/${pool.id}`
                                        )
                                    }
                                >
                                    <Settings className='h-4 w-4' />
                                </Button>
                            </div>
                        )}
                    </ProtectedRole>
                    <div>
                        <h3 className='text-sm font-medium'>
                            Name: <span className='pl-2'>{getPoolName()}</span>
                        </h3>
                    </div>
                    <div>
                        <h3 className='text-sm font-medium'>
                            Type: <span className='pl-2'>{getTypeBadge()}</span>
                        </h3>
                    </div>
                    <div>
                        <h3 className='text-sm font-medium'>
                            Status:{" "}
                            <span className='pl-2'>{getStatusBadge()}</span>
                        </h3>
                    </div>
                    <div>
                        <h3 className='text-sm font-medium'>
                            Total Codes:{" "}
                            <span className='pl-2'>{pool.totalCode}</span>
                        </h3>
                    </div>
                    <div>
                        <h3 className='text-sm font-medium'>
                            From Time:{" "}
                            <span className='pl-2'>
                                {formatDate(pool.fromTime)}
                            </span>
                        </h3>
                    </div>
                    <div>
                        <h3 className='text-sm font-medium'>
                            To Time:{" "}
                            <span className='pl-2'>
                                {formatDate(pool.toTime)}
                            </span>
                        </h3>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

function CodeListCard({
    pool,
    codes,
    totalCodes,
    isLoadingCodes,
    pageIndex,
    pageSize,
    onDraw,
    onReload
}: {
    pool: IPoolLuckyDraw;
    codes: ICodePoolLuckyDraw[];
    totalCodes: number;
    isLoadingCodes: boolean;
    pageIndex: number;
    pageSize: number;
    onDraw: () => void;
    onReload: () => void;
}) {
    return (
        <Card>
            <CardHeader>
                <div className='flex items-center justify-between gap-2'>
                    <CardTitle>Code List</CardTitle>
                    <ProtectedRole
                        id={PERMISSIONS.LuckyDraw.roles.drawPoolDetail}
                    >
                        {pool.status === 0 && !isLoadingCodes && (
                            <Button
                                size='sm'
                                className='ml-2 transform bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 font-medium text-white shadow-lg transition-all duration-200 hover:scale-105 hover:from-yellow-500 hover:via-orange-600 hover:to-red-600 hover:shadow-xl'
                                onClick={onDraw}
                            >
                                <Target className='mr-2 h-4 w-4' />
                                Draw
                            </Button>
                        )}
                    </ProtectedRole>
                </div>
            </CardHeader>
            <CardContent>
                <div className='relative flex min-h-[calc(75vh-240px)] flex-1 overflow-auto'>
                    <CodeTable
                        data={codes}
                        totalItems={totalCodes}
                        isLoading={isLoadingCodes}
                        pageIndex={pageIndex}
                        pageSize={pageSize}
                        onReload={onReload}
                        columns={codeColumns(pageIndex, pageSize)}
                    />
                </div>
            </CardContent>
        </Card>
    );
}
