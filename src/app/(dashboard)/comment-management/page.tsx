"use client";

import { Heading } from "@/components/ui/heading";
import { Separator } from "@/components/ui/separator";
import PageContainer from "@/components/layout/page-container";
import CommentList from "@/features/comment/tables/comment-list";
import ProtectedPage from "@/components/ProtectedPage";
import { PERMISSIONS } from "@/config/permissions";
import ProtectedRole from "@/components/ProtectedRole";

export default function CommentManagementPage() {
    return (
        <ProtectedPage pageData={PERMISSIONS.CommentManagement}>
            <PageContainer scrollable={false}>
                <div className='flex flex-1 flex-col space-y-4'>
                    <Heading
                        title='Comments'
                        description='View and manage all user comments on the platform.'
                    />
                    <Separator />

                    <ProtectedRole
                        id={PERMISSIONS.CommentManagement.roles.view}
                    >
                        <CommentList />
                    </ProtectedRole>
                </div>
            </PageContainer>
        </ProtectedPage>
    );
}
