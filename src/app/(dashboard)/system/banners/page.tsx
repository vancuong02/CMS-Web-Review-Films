"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { IconPlus } from "@tabler/icons-react";
import { Heading } from "@/components/ui/heading";
import { PERMISSIONS } from "@/config/permissions";
import { Separator } from "@/components/ui/separator";
import ProtectedPage from "@/components/ProtectedPage";
import ProtectedRole from "@/components/ProtectedRole";
import { buttonVariants } from "@/components/ui/button";
import BannerList from "@/features/banner/tables/banner-list";
import PageContainer from "@/components/layout/page-container";

export default function BannerPage() {
    return (
        <ProtectedPage pageData={PERMISSIONS.Banners}>
            <PageContainer scrollable={false}>
                <div className='flex flex-1 flex-col space-y-4'>
                    <div className='flex items-start justify-between'>
                        <Heading title='Banners' description='Manage banners' />
                        <ProtectedRole id={PERMISSIONS.Banners.roles.create}>
                            <Link
                                href='/system/banners/new'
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

                    <ProtectedRole id={PERMISSIONS.Banners.roles.view}>
                        <BannerList />
                    </ProtectedRole>
                </div>
            </PageContainer>
        </ProtectedPage>
    );
}
