"use client";

import { cn } from "@/lib/utils";
import { IconPlus } from "@tabler/icons-react";
import { useState } from "react";
import PageContainer from "@/components/layout/page-container";
import { buttonVariants } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { Separator } from "@/components/ui/separator";
import ListingPage from "@/features/web-page/tables/list-page";
import ProtectedPage from "@/components/ProtectedPage";
import { PERMISSIONS } from "@/config/permissions";
import ProtectedRole from "@/components/ProtectedRole";

export default function Page() {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <ProtectedPage pageData={PERMISSIONS.PageManagement}>
            <PageContainer scrollable={false}>
                <div className='flex flex-1 flex-col space-y-4'>
                    <div className='space-y-2'>
                        <div className='flex items-start justify-between'>
                            <Heading
                                title='Pages'
                                description='Manage your list of sites with multilingual support.'
                            />
                            <ProtectedRole
                                id={PERMISSIONS.PageManagement.roles.create}
                            >
                                <div
                                    onClick={() => setIsOpen(true)}
                                    className={cn(
                                        buttonVariants(),
                                        "text-xs md:text-sm"
                                    )}
                                >
                                    <IconPlus className='mr-2 h-4 w-4' /> Add
                                    New
                                </div>
                            </ProtectedRole>
                        </div>
                        <Separator />
                    </div>

                    <ProtectedRole id={PERMISSIONS.PageManagement.roles.view}>
                        <ListingPage
                            isOpen={isOpen}
                            onClose={() => setIsOpen(false)}
                        />
                    </ProtectedRole>
                </div>
            </PageContainer>
        </ProtectedPage>
    );
}
