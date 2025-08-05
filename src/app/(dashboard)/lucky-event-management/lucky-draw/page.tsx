"use client";

import { Heading } from "@/components/ui/heading";
import { Separator } from "@/components/ui/separator";
import PageContainer from "@/components/layout/page-container";
import { LuckyDrawTabs } from "@/features/lucky-event/lucky-draw/pages/lucky-draw";
import ProtectedPage from "@/components/ProtectedPage";
import { PERMISSIONS } from "@/config/permissions";

export default function LuckyDrawPage() {
    return (
        <ProtectedPage pageData={PERMISSIONS.LuckyDraw}>
            <PageContainer>
                <div className='flex flex-1 flex-col space-y-4'>
                    <div className='flex items-start justify-between'>
                        <Heading
                            title='Lucky Draw'
                            description='Manage lucky draw'
                        />
                    </div>
                    <Separator />

                    <LuckyDrawTabs />
                </div>
            </PageContainer>
        </ProtectedPage>
    );
}
