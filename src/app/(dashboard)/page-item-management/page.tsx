"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { IconPlus } from "@tabler/icons-react";
import { useSearchParams } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { Separator } from "@/components/ui/separator";
import ProtectedRole from "@/components/ProtectedRole";
import { PERMISSIONS } from "@/config/permissions";
import PageContainer from "@/components/layout/page-container";
import PageItemListingPage from "@/features/page-item-management/pages/list-page-items";

export default function Page() {
    const searchParams = useSearchParams();
    const webPageId = searchParams.get("webPageId");

    return (
        <PageContainer scrollable={false}>
            <div className='flex flex-1 flex-col space-y-4'>
                <div className='flex items-start justify-between'>
                    <Heading
                        title='Page Item'
                        description='Manage page items'
                    />
                    <ProtectedRole
                        id={PERMISSIONS.PageManagement.roles.createPageItem}
                    >
                        <Link
                            href={`/page-item-management/new?webPageId=${webPageId}`}
                            className={cn(
                                buttonVariants(),
                                "text-xs md:text-sm"
                            )}
                        >
                            <IconPlus className='mr-2 h-4 w-4' /> Add New
                        </Link>
                    </ProtectedRole>
                </div>
                <Separator />

                <PageItemListingPage />
            </div>
        </PageContainer>
    );
}
