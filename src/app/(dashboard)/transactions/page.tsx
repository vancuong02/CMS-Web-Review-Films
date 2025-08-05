"use client";

import PageContainer from "@/components/layout/page-container";
import ProtectedPage from "@/components/ProtectedPage";
import { Heading } from "@/components/ui/heading";
import { Separator } from "@/components/ui/separator";
import { DataTableSkeleton } from "@/components/ui/table/data-table-skeleton";
import { PERMISSIONS } from "@/config/permissions";
import TransactionsListingPage from "@/features/transactions/list-transactions";
import { Suspense } from "react";

export default function TransactionsPage() {
    return (
        <ProtectedPage pageData={PERMISSIONS.Transactions}>
            <PageContainer scrollable={true}>
                <div className='flex flex-1 flex-col space-y-4'>
                    <div className='flex items-start justify-between'>
                        <Heading
                            title='Transactions'
                            description='Manage transactions'
                        />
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
                        <TransactionsListingPage />
                    </Suspense>
                </div>
            </PageContainer>
        </ProtectedPage>
    );
}
