"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import luckySpinService from "@/services/lucky-spin.service";
import { ILuckySpinDetail, TLuckySpinPrize } from "@/types/lucky-spin.type";
import Image from "next/image";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Award } from "lucide-react";
import Link from "next/link";

export default function LuckySpinDetail() {
    const { slug } = useParams();

    const [isLoading, setIsLoading] = useState(true);
    const [luckySpinDetail, setLuckySpinDetail] =
        useState<ILuckySpinDetail | null>(null);
    const [prizes, setPrizes] = useState<TLuckySpinPrize[]>([]);

    const fetchDetail = useCallback(async () => {
        if (!slug) return;
        setIsLoading(true);
        try {
            const res = await luckySpinService.getLuckySpinById(Number(slug));
            setLuckySpinDetail(res);
        } catch (error) {
        } finally {
            setIsLoading(false);
        }
    }, [slug]);

    const fetchPrizes = useCallback(async () => {
        if (!slug) return;
        setIsLoading(true);
        try {
            const res = await luckySpinService.getPrize(Number(slug));
            setPrizes(res);
        } catch (error) {
        } finally {
            setIsLoading(false);
        }
    }, [slug]);

    useEffect(() => {
        Promise.all([fetchDetail(), fetchPrizes()]);
    }, [fetchDetail, fetchPrizes]);

    if (isLoading) {
        return <div>Loading...</div>;
    }

    return (
        <div className='space-y-8'>
            {/* Lucky Spin General Information */}
            <div className='grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6'>
                <Card>
                    <CardHeader>
                        <CardTitle className='text-lg'>
                            General Information
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className='space-y-4'>
                            <div>
                                <span className='font-semibold'>Name: </span>
                                <span className='text-[15px]'>
                                    {
                                        luckySpinDetail?.names.find(
                                            (item) => item.languageCode === "en"
                                        )?.name
                                    }
                                </span>
                            </div>
                            <div>
                                <span className='font-semibold'>
                                    Start Time:{" "}
                                </span>
                                <span className='text-[15px]'>
                                    {luckySpinDetail?.startTime
                                        ? format(
                                              new Date(
                                                  luckySpinDetail?.startTime ||
                                                      ""
                                              ),
                                              "dd/MM/yyyy HH:mm:ss"
                                          )
                                        : ""}
                                </span>
                            </div>
                            <div>
                                <span className='font-semibold'>
                                    End Time:{" "}
                                </span>

                                <span className='text-[15px]'>
                                    {luckySpinDetail?.endTime
                                        ? format(
                                              new Date(
                                                  luckySpinDetail?.endTime || ""
                                              ),
                                              "dd/MM/yyyy HH:mm:ss"
                                          )
                                        : ""}
                                </span>
                            </div>
                            <div>
                                <span className='font-semibold'>Status: </span>
                                <Badge
                                    variant={
                                        luckySpinDetail?.status === 1
                                            ? "success"
                                            : "destructive"
                                    }
                                    className='px-2 py-1 text-sm'
                                >
                                    {luckySpinDetail?.status === 1
                                        ? "ACTIVE"
                                        : "INACTIVE"}
                                </Badge>
                            </div>
                            <div className='space-y-2'>
                                <span className='font-semibold'>Rules: </span>
                                <div
                                    className='text-muted-foreground text-sm'
                                    dangerouslySetInnerHTML={{
                                        __html:
                                            luckySpinDetail?.rule.descriptions.find(
                                                (item) =>
                                                    item.languageCode === "en"
                                            )?.description ?? ""
                                    }}
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Prize List */}
                <Card className='rounded-lg border'>
                    <CardHeader className='flex items-center justify-between'>
                        <CardTitle className='text-lg'>
                            Prize List ({prizes.length})
                        </CardTitle>

                        <Link
                            href={`/lucky-event-management/lucky-spin/${slug}/prizes`}
                        >
                            <Button className='w-fit'>
                                <Award className='h-3 w-3' />
                                Add Prize
                            </Button>
                        </Link>
                    </CardHeader>
                    <CardContent className='space-y-3'>
                        {prizes.map((prize, index) => (
                            <div
                                key={index}
                                className='flex items-center justify-between gap-6 rounded-lg border p-2 pl-3'
                            >
                                <div className='flex items-center gap-2'>
                                    <span className='h-5 w-5 rounded-full bg-neutral-200 text-center text-[13px] leading-5 font-medium text-neutral-900 dark:bg-neutral-700 dark:text-neutral-100'>
                                        {index + 1}
                                    </span>
                                    <div className='flex items-center gap-3'>
                                        <Image
                                            width={1000}
                                            height={1000}
                                            src={
                                                prize.icon ||
                                                "/images/empty-image.jpg"
                                            }
                                            alt='Prize icon'
                                            className='h-14 w-14 rounded-lg'
                                        />
                                        <div>
                                            <div>
                                                <span className='font-semibold'>
                                                    Name:{" "}
                                                </span>
                                                <span>
                                                    {
                                                        prize.labels.find(
                                                            (item) =>
                                                                item.languageCode ===
                                                                "en"
                                                        )?.name
                                                    }
                                                </span>
                                            </div>
                                            <div className='space-y-2'>
                                                <div>
                                                    <span className='font-semibold'>
                                                        Type:{" "}
                                                    </span>
                                                    {prize.type}
                                                </div>
                                            </div>
                                            <div className='flex gap-1'>
                                                <span className='line-clamp-1 font-semibold'>
                                                    Random Weight:{" "}
                                                </span>
                                                <span className='line-clamp-1'>
                                                    {prize.randomWeight}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
