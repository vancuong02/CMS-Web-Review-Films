"use client";

import { Heading } from "@/components/ui/heading";
import { Separator } from "@/components/ui/separator";
import LoyaltyPage from "@/features/loyalty/list-loyalty";
import PageContainer from "@/components/layout/page-container";
import ProtectedPage from "@/components/ProtectedPage";
import { PERMISSIONS } from "@/config/permissions";
import ProtectedRole from "@/components/ProtectedRole";

export default function SMSPage() {
    return (
        <ProtectedPage pageData={PERMISSIONS.Loyalty}>
            <PageContainer scrollable={false}>
                <div className='flex flex-1 flex-col space-y-4'>
                    <div className='flex items-start justify-between'>
                        <Heading title='Loyalty' description='Manage Loyalty' />
                    </div>
                    <Separator />

                    <ProtectedRole id={PERMISSIONS.Loyalty.roles.view}>
                        <LoyaltyPage />
                    </ProtectedRole>
                </div>
            </PageContainer>
        </ProtectedPage>
    );
}
