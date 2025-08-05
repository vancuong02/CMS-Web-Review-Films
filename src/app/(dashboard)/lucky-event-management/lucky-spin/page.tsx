"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { IconPlus } from "@tabler/icons-react";
import { Heading } from "@/components/ui/heading";
import { Separator } from "@/components/ui/separator";
import { buttonVariants } from "@/components/ui/button";
import PageContainer from "@/components/layout/page-container";
import { LuckySpinContainer } from "@/features/lucky-event/lucky-spin/components/LuckySpinContainer";
import ProtectedPage from "@/components/ProtectedPage";
import { PERMISSIONS } from "@/config/permissions";
import ProtectedRole from "@/components/ProtectedRole";

export default function LuckyWheelPage() {
    const searchParams = useSearchParams();
    const currentTab = searchParams.get("tab") || "lucky-spin";

    return (
        <ProtectedPage pageData={PERMISSIONS.LuckySpin}>
            <PageContainer>
                <div className='flex flex-1 flex-col space-y-4'>
                    <div className='space-y-2'>
                        <div className='flex items-start justify-between'>
                            <Heading
                                title='Lucky Spin'
                                description='Manage and configure lucky spin events'
                            />
                            <ProtectedRole
                                id={PERMISSIONS.LuckySpin.roles.createLuckySpin}
                            >
                                {currentTab === "lucky-spin" && (
                                    <Link
                                        href='/lucky-event-management/lucky-spin/new'
                                        className={cn(
                                            buttonVariants(),
                                            "text-xs md:text-sm"
                                        )}
                                    >
                                        <IconPlus className='h-4 w-4' />
                                        Add Lucky Spin
                                    </Link>
                                )}
                            </ProtectedRole>
                        </div>
                        <Separator />
                    </div>

                    <LuckySpinContainer />
                </div>
            </PageContainer>
        </ProtectedPage>
    );
}
