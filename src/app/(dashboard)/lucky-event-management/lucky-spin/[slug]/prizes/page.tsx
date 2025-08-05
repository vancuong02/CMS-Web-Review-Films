import { Heading } from "@/components/ui/heading";
import { Separator } from "@/components/ui/separator";
import PageContainer from "@/components/layout/page-container";
import ListPrize from "@/features/lucky-event/lucky-spin/components/ListPrize";

export default function PrizeListPage() {
    return (
        <PageContainer>
            <div className='flex flex-1 flex-col space-y-4'>
                <div className='space-y-2'>
                    <Heading
                        title='Manage Prizes'
                        description='Manage prizes for your lucky spin'
                    />
                    <Separator />
                </div>

                <ListPrize />
            </div>
        </PageContainer>
    );
}
