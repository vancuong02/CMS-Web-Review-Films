import { Heading } from "@/components/ui/heading";
import { Separator } from "@/components/ui/separator";
import PageContainer from "@/components/layout/page-container";
import LuckySpinDetail from "@/features/lucky-event/lucky-spin/components/LuckySpinDetail";

export default function LuckySpinDetailPage() {
    return (
        <PageContainer>
            <div className='flex flex-1 flex-col space-y-4'>
                <div className='space-y-2'>
                    <Heading
                        title='Lucky Spin Detail'
                        description='View and manage lucky spin event details'
                    />
                    <Separator />
                </div>

                <LuckySpinDetail />
            </div>
        </PageContainer>
    );
}
