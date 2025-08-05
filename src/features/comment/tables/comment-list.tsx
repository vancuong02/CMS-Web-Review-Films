"use client";

import { useQueryState } from "nuqs";
import { useCallback, useEffect, useState } from "react";
import { CommentTable } from ".";
import { columns } from "./columns";
import commnentService, { IComment } from "@/services/comment.service";

// Dữ liệu giả cho comments

export default function CommentList() {
    const [pageSize] = useQueryState("pageSize", {
        defaultValue: "50",
        history: "push"
    });

    const [pageIndex] = useQueryState("pageIndex", {
        defaultValue: "1",
        history: "push"
    });

    const [videoNameFilter] = useQueryState("videoName", {
        history: "push"
    });

    const [isBlockedFilter] = useQueryState("isBlocked", {
        history: "push"
    });

    const [usernameFilter] = useQueryState("username", {
        history: "push"
    });

    const [contentFilter] = useQueryState("content", {
        history: "push"
    });

    const [isLoading, setIsLoading] = useState(false);
    const [totalComments, setTotaComments] = useState(0);
    const [commnents, setComments] = useState<IComment[]>([]);

    const fetchBanners = useCallback(async () => {
        setIsLoading(true);
        try {
            const filters: any = {
                pageSize: Number(pageSize),
                pageIndex: Number(pageIndex),
                videoName: videoNameFilter,
                username: usernameFilter,
                content: contentFilter,
                isBlocked: isBlockedFilter ? isBlockedFilter[0] : null
            };

            const data = await commnentService.getComments(filters);

            setComments(data.data);
            setTotaComments(data.totalRecords);
        } catch (error) {
            setComments([]);
            setTotaComments(0);
        } finally {
            setIsLoading(false);
        }
    }, [
        pageSize,
        pageIndex,
        videoNameFilter,
        isBlockedFilter,
        usernameFilter,
        contentFilter
    ]);

    useEffect(() => {
        fetchBanners();
    }, [fetchBanners]);

    return (
        <CommentTable
            data={commnents}
            totalItems={totalComments}
            pageIndex={Number(pageIndex)}
            pageSize={Number(pageSize)}
            isLoading={isLoading}
            columns={columns(Number(pageIndex), Number(pageSize), fetchBanners)}
            onReload={fetchBanners}
        />
    );
}
