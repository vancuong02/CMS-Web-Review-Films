"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { toast } from "sonner";
import { useQueryState } from "nuqs";
import commentService from "@/services/comment.service";
import { IComment } from "@/types/comments.type";
import { CommentsTable } from ".";
import { columns } from "./comments-table/columns";
import { getDefaultDateFilterValue } from "@/components/ui/table/data-table-date-filter";

interface CustomerCommentsTabProps {
    customerId: number;
    isActive: boolean;
}

interface Filters {
    pageSize: number;
    pageIndex: number;
    userId: number;
    videoName?: string;
    isBlocked?: boolean;
    fromDate?: string;
    toDate?: string;
    content?: string;
}

function formatDateTime(date: number | string, forceEndOfDay = false) {
    const d = new Date(Number(date));
    if (forceEndOfDay) {
        d.setHours(23, 59, 59, 0);
    }
    const pad = (n: number) => n.toString().padStart(2, "0");
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export default function CustomerCommentsTab({
    customerId,
    isActive
}: CustomerCommentsTabProps) {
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

    const [contentFilter] = useQueryState("content", {
        history: "push"
    });

    const [isBlockedFilter] = useQueryState("isBlocked", {
        history: "push"
    });

    const defaultFromDate = String(getDefaultDateFilterValue("fromDate"));
    const defaultToDate = String(getDefaultDateFilterValue("toDate"));

    const [fromDateFilter] = useQueryState("fromDate", {
        defaultValue: defaultFromDate,
        history: "push"
    });
    const [toDateFilter] = useQueryState("toDate", {
        defaultValue: defaultToDate,
        history: "push"
    });

    const [comments, setComments] = useState<IComment[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [totalComments, setTotalComments] = useState(0);

    const tableRef = useRef<any>(null);

    const fetchComments = useCallback(async () => {
        if (!isActive) return;

        try {
            setIsLoading(true);

            const filters: Filters = {
                pageSize: Number(pageSize),
                pageIndex: Number(pageIndex),
                userId: customerId
            };

            if (videoNameFilter) {
                filters.videoName = videoNameFilter;
            }
            if (typeof isBlockedFilter?.[0] !== "undefined") {
                filters.isBlocked = isBlockedFilter[0] === "true";
            }

            if (fromDateFilter) {
                filters.fromDate = formatDateTime(fromDateFilter);
            }

            if (toDateFilter) {
                filters.toDate = formatDateTime(toDateFilter, true);
            }

            if (contentFilter) {
                filters.content = contentFilter;
            }

            const res: any = await commentService.getCommentsByUser(filters);

            setComments(res.data);
            setTotalComments(res.totalRecords);
        } catch (error) {
            toast.error("Failed to load comments");
            setComments([]);
            setTotalComments(0);
        } finally {
            setIsLoading(false);
        }
    }, [
        customerId,
        isActive,
        pageIndex,
        pageSize,
        videoNameFilter,
        isBlockedFilter,
        fromDateFilter,
        toDateFilter,
        contentFilter
    ]);

    useEffect(() => {
        if (!isActive) return;
        // Chỉ fetch khi fromDateFilter và toDateFilter đã có trên URL
        const params = new URLSearchParams(window.location.search);
        const urlFromDate = params.get("fromDate");
        const urlToDate = params.get("toDate");
        if (urlFromDate && urlToDate) {
            fetchComments();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fetchComments, fromDateFilter, toDateFilter]);

    useEffect(() => {
        if (!isActive) return;
        // Chủ động set filter value cho table khi vào trang
        if (tableRef.current) {
            const table = tableRef.current;
            if (!table.getColumn("fromDate")?.getFilterValue()) {
                table
                    .getColumn("fromDate")
                    ?.setFilterValue(getDefaultDateFilterValue("fromDate"));
            }
            if (!table.getColumn("toDate")?.getFilterValue()) {
                table
                    .getColumn("toDate")
                    ?.setFilterValue(getDefaultDateFilterValue("toDate"));
            }
        }
    }, [isActive]);

    return (
        <div className='relative flex min-h-[calc(100vh-240px)] flex-1 overflow-auto'>
            <CommentsTable
                data={comments}
                totalItems={totalComments}
                pageIndex={Number(pageIndex)}
                pageSize={Number(pageSize)}
                isLoading={isLoading}
                columns={
                    columns(
                        Number(pageIndex),
                        Number(pageSize),
                        fetchComments
                    ) as any
                }
                onReload={fetchComments}
            />
        </div>
    );
}
