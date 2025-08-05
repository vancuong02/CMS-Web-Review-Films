"use client";

import PageContainer from "@/components/layout/page-container";
import { Heading } from "@/components/ui/heading";
import { Separator } from "@/components/ui/separator";
import { DataTableSkeleton } from "@/components/ui/table/data-table-skeleton";
import DynamicListingPage from "@/features/dynamic/pages/list-dynamic";
import { Suspense } from "react";

export default function DynamicPage() {
    return (
        <PageContainer scrollable={false}>
            <div className='flex flex-1 flex-col space-y-4'>
                <div className='flex items-start justify-between'>
                    <Heading title='Dynamic' description='Manage dynamic' />
                </div>
                <Separator />
                <Suspense
                    fallback={
                        <DataTableSkeleton
                            columnCount={8}
                            rowCount={8}
                            filterCount={2}
                        />
                    }
                >
                    <DynamicListingPage />
                </Suspense>
            </div>
        </PageContainer>
    );
}
