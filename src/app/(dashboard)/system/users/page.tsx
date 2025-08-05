"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { IconPlus } from "@tabler/icons-react";
import ProtectedPage from "@/components/ProtectedPage";
import ProtectedRole from "@/components/ProtectedRole";
import { buttonVariants } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { Separator } from "@/components/ui/separator";
import { PERMISSIONS } from "@/config/permissions";
import PageContainer from "@/components/layout/page-container";
import UserListingPage from "@/features/user/components/user-listing";

export default function Page() {
    return (
        <ProtectedPage pageData={PERMISSIONS.Users}>
            <PageContainer scrollable={false}>
                <div className='flex flex-1 flex-col space-y-4'>
                    <div className='flex items-start justify-between'>
                        <Heading title='Users' description='Manage users ' />
                        <ProtectedRole id={PERMISSIONS.Users.roles.create}>
                            <Link
                                href='/system/users/new'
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

                    <ProtectedRole id={PERMISSIONS.Users.roles.view}>
                        <UserListingPage />
                    </ProtectedRole>
                </div>
            </PageContainer>
        </ProtectedPage>
    );
}
