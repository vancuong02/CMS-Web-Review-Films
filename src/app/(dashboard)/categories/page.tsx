"use client";

import PageContainer from "@/components/layout/page-container";
import { buttonVariants } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { Separator } from "@/components/ui/separator";
import { DataTableSkeleton } from "@/components/ui/table/data-table-skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CategoryListingPage from "@/features/category/pages/list-category";
import DynamicListingPage from "@/features/dynamic/pages/list-dynamic";
import { cn } from "@/lib/utils";
import { IconPlus } from "@tabler/icons-react";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";

export default function CategoriesPage() {
    const searchParams = useSearchParams();
    const tabParam = searchParams.get("tab") || "category";
    const [activeTab, setActiveTab] = useState(tabParam);
    const router = useRouter();

    // Sync tab with query param
    useEffect(() => {
        setActiveTab(tabParam);
    }, [tabParam]);

    // When tab changes, update query param
    const handleTabChange = (value: string) => {
        setActiveTab(value);
        router.push(`/categories?tab=${value}`);
    };

    return (
        <PageContainer scrollable={false}>
            <div className='flex flex-1 flex-col space-y-4'>
                <div className='flex items-start justify-between'>
                    <Heading title='Category' description='Manage categories' />
                    <Link
                        href={`/${activeTab}/new`}
                        className={cn(buttonVariants(), "text-xs md:text-sm")}
                    >
                        <IconPlus className='mr-2 h-4 w-4' /> Add New
                    </Link>
                </div>
                <Separator />
                <Tabs
                    value={activeTab}
                    className='w-full'
                    onValueChange={handleTabChange}
                >
                    <TabsList className='sm:1/2 flex h-10 w-full rounded-lg p-1 lg:w-1/3'>
                        <TabsTrigger
                            value='category'
                            className='flex-1 rounded-lg transition-all data-[state=active]:bg-white data-[state=active]:font-bold data-[state=active]:text-black data-[state=active]:shadow-sm data-[state=inactive]:bg-transparent data-[state=inactive]:text-gray-500'
                        >
                            Category
                        </TabsTrigger>
                        <TabsTrigger
                            value='dynamic'
                            className='flex-1 rounded-lg transition-all data-[state=active]:bg-white data-[state=active]:font-bold data-[state=active]:text-black data-[state=active]:shadow-sm data-[state=inactive]:bg-transparent data-[state=inactive]:text-gray-500'
                        >
                            Dynamic
                        </TabsTrigger>
                    </TabsList>
                    <TabsContent value='category'>
                        <Suspense
                            fallback={
                                <DataTableSkeleton
                                    columnCount={4}
                                    rowCount={8}
                                    filterCount={1}
                                />
                            }
                        >
                            <CategoryListingPage />
                        </Suspense>
                    </TabsContent>
                    <TabsContent value='dynamic'>
                        <Suspense
                            fallback={
                                <DataTableSkeleton
                                    columnCount={5}
                                    rowCount={8}
                                    filterCount={1}
                                />
                            }
                        >
                            <DynamicListingPage />
                        </Suspense>
                    </TabsContent>
                </Tabs>
            </div>
        </PageContainer>
    );
}
