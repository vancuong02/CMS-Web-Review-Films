"use client";

import VideoAnalyticsDashboard from "@/components/dashboard/video-analytics-dashboard";
import PageContainer from "@/components/layout/page-container";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DailyPaidFeeUserChart } from "@/features/overview/components/daily-paid-fee-user-chart";
import { DailyRevenueChart } from "@/features/overview/components/daily-revenue-chart";
import { MonthlyRevenueChart } from "@/features/overview/components/monthly-revenue-chart";
import NewRegisterUserDailyChart from "@/features/overview/components/new-register-user-daily-chart";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function OverviewPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const tabFromUrl = searchParams.get("tab") || "overview";
    const [tab, setTab] = useState(tabFromUrl);

    useEffect(() => {
        setTab(tabFromUrl);
    }, [tabFromUrl]);

    const handleTabChange = (value: string) => {
        const params = new URLSearchParams(Array.from(searchParams.entries()));
        params.set("tab", value);
        router.push(`?${params.toString()}`);
    };

    return (
        <PageContainer>
            <div className='flex flex-1 flex-col space-y-2 pb-3'>
                <div className='flex items-center justify-between space-y-2'>
                    <h2 className='py-2 text-2xl font-bold tracking-tight'>
                        Hi, Welcome back 👋
                    </h2>
                </div>

                <Tabs
                    value={tab}
                    onValueChange={handleTabChange}
                    className='w-full'
                >
                    <TabsList className='grid w-full grid-cols-2'>
                        <TabsTrigger value='overview'>Overview</TabsTrigger>
                        <TabsTrigger value='analytics'>Analytics</TabsTrigger>
                    </TabsList>
                    <TabsContent value='overview'>
                        <div className='*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs md:grid-cols-1 lg:grid-cols-2'>
                            <DailyPaidFeeUserChart />
                            <NewRegisterUserDailyChart />
                            <DailyRevenueChart />
                            <MonthlyRevenueChart />
                        </div>
                    </TabsContent>

                    <TabsContent value='analytics'>
                        <VideoAnalyticsDashboard />
                    </TabsContent>
                </Tabs>
            </div>
        </PageContainer>
    );
}
