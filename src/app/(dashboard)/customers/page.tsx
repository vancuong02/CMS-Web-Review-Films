"use client";

import PageContainer from "@/components/layout/page-container";
import ProtectedRole from "@/components/ProtectedRole";
import { Heading } from "@/components/ui/heading";
import { Separator } from "@/components/ui/separator";
import { DataTableSkeleton } from "@/components/ui/table/data-table-skeleton";
import { PERMISSIONS } from "@/config/permissions";
import CustomerListingPage from "@/features/customers/pages/list-customers";
import { Suspense } from "react";

export default function CustomersPage() {
    return (
        <PageContainer scrollable={false}>
            <div className='flex flex-1 flex-col space-y-4'>
                <div className='flex items-start justify-between'>
                    <Heading
                        title='Customer Management'
                        description='Manage customers'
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
                    <ProtectedRole id={PERMISSIONS.Customers.roles.view}>
                        <CustomerListingPage />
                    </ProtectedRole>
                </Suspense>
            </div>
        </PageContainer>
    );
}
