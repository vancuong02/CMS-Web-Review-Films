"use client";

import { Heading } from "@/components/ui/heading";
import { Separator } from "@/components/ui/separator";
import PageContainer from "@/components/layout/page-container";
import CategoryListingPage from "@/features/category/pages/list-category";

export default function CategoryPage() {
    return (
        <PageContainer scrollable={false}>
            <div className='flex flex-1 flex-col space-y-4'>
                <div className='flex items-start justify-between'>
                    <Heading title='Category' description='Manage category' />
                </div>
                <Separator />

                <CategoryListingPage />
            </div>
        </PageContainer>
    );
}
