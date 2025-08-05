"use client";

import { Heading } from "@/components/ui/heading";
import { Separator } from "@/components/ui/separator";
import PageContainer from "@/components/layout/page-container";
import CreateLuckySpin from "@/features/lucky-event/lucky-spin/components/CreateLuckySpin";

export default function NewLuckySpin() {
    return (
        <PageContainer>
            <div className='flex flex-1 flex-col space-y-4'>
                <div className='space-y-2'>
                    <Heading
                        title='Lucky Spin'
                        description='Create new lucky spin'
                    />

                    <Separator />
                </div>

                <CreateLuckySpin />
            </div>
        </PageContainer>
    );
}
