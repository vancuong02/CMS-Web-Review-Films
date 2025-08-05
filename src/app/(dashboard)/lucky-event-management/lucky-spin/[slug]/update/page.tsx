import { Heading } from "@/components/ui/heading";
import { Separator } from "@/components/ui/separator";
import PageContainer from "@/components/layout/page-container";
import UpdateLuckySpin from "@/features/lucky-event/lucky-spin/components/UpdateLuckySpin";

export default function UpdateLuckySpinPage() {
    return (
        <PageContainer>
            <div className='flex flex-1 flex-col space-y-4'>
                <div className='space-y-2'>
                    <Heading
                        title='Update Lucky Spin'
                        description='Modify and customize your lucky spin settings'
                    />
                    <Separator />
                </div>

                <UpdateLuckySpin />
            </div>
        </PageContainer>
    );
}
