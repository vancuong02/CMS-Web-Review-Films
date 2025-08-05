"use client";

import { useCallback, useEffect, useState } from "react";
import GroupList from "./components/group-list";
import GroupDetail from "./components/group-detail";
import groupService from "@/services/group.service";
import { Group, TGroupDetail } from "@/types/user.type";
import PageContainer from "@/components/layout/page-container";
import ProtectedPage from "@/components/ProtectedPage";
import { PERMISSIONS } from "@/config/permissions";

export default function UserGroupView() {
    const [groupList, setGroupList] = useState<Group[]>([]);
    const [selectedGroupId, setSelectedGroupId] = useState(1);
    const [groupDetail, setGroupDetail] = useState<TGroupDetail | null>(null);

    const fetchGroupList = async () => {
        setGroupList(await groupService.getGroups());
    };
    useEffect(() => {
        fetchGroupList();
    }, []);

    const fetchGroupDetail = useCallback(async () => {
        if (!selectedGroupId) return;
        setGroupDetail(await groupService.getGroupById(selectedGroupId));
    }, [selectedGroupId]);

    useEffect(() => {
        fetchGroupDetail();
    }, [fetchGroupDetail]);

    return (
        <ProtectedPage pageData={PERMISSIONS.UserGroups}>
            <PageContainer>
                <div className='grid w-full grid-cols-12 gap-4'>
                    <div className='col-span-12 lg:col-span-4'>
                        <GroupList
                            groups={groupList}
                            selectedGroupId={selectedGroupId}
                            onGroupSelect={setSelectedGroupId}
                            onGroupCreated={fetchGroupList}
                        />
                    </div>

                    <div className='col-span-12 lg:col-span-8'>
                        {groupDetail && (
                            <GroupDetail
                                groupDetail={groupDetail}
                                fetchGroupList={fetchGroupList}
                                fetchGroupDetail={fetchGroupDetail}
                            />
                        )}
                    </div>
                </div>
            </PageContainer>
        </ProtectedPage>
    );
}
