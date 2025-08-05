"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { IconPlus } from "@tabler/icons-react";
import { ListPopups } from "@/features/popups";
import ProtectedPage from "@/components/ProtectedPage";
import ProtectedRole from "@/components/ProtectedRole";
import { buttonVariants } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { Separator } from "@/components/ui/separator";
import { PERMISSIONS } from "@/config/permissions";
import PageContainer from "@/components/layout/page-container";

export default function PopupListingPage() {
    return (
        <ProtectedPage pageData={PERMISSIONS.Popups}>
            <PageContainer scrollable={false}>
                <div className='flex flex-1 flex-col space-y-4'>
                    <div className='flex items-start justify-between'>
                        <Heading title='Popups' description='Manage popups ' />
                        <ProtectedRole id={PERMISSIONS.Popups.roles.create}>
                            <Link
                                href='/system/popups/new'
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

                    <ProtectedRole id={PERMISSIONS.Popups.roles.view}>
                        <ListPopups />
                    </ProtectedRole>
                </div>
            </PageContainer>
        </ProtectedPage>
    );
}
