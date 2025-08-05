"use client";

import SmsPage from "@/features/sms/list-sms";
import { Heading } from "@/components/ui/heading";
import { Separator } from "@/components/ui/separator";
import PageContainer from "@/components/layout/page-container";
import ProtectedPage from "@/components/ProtectedPage";
import { PERMISSIONS } from "@/config/permissions";
import ProtectedRole from "@/components/ProtectedRole";

export default function SMSPage() {
    return (
        <ProtectedPage pageData={PERMISSIONS.Sms}>
            <PageContainer scrollable={false}>
                <div className='flex flex-1 flex-col space-y-4'>
                    <div className='flex items-start justify-between'>
                        <Heading title='SMS' description='Manage SMS' />
                    </div>
                    <Separator />

                    <ProtectedRole id={PERMISSIONS.Sms.roles.view}>
                        <SmsPage />
                    </ProtectedRole>
                </div>
            </PageContainer>
        </ProtectedPage>
    );
}
