"use client";

import { useQueryState } from "nuqs";
import { useCallback, useEffect, useState } from "react";
import { BannerTable } from ".";
import { columns } from "./columns";
import bannerService, { IBannerRes } from "@/services/banner.service";
import pageService from "@/services/page.service";

export interface WebPageOption {
    label: string;
    value: string;
}

export default function BannerList() {
    const [pageSize] = useQueryState("pageSize", {
        defaultValue: "50",
        history: "push"
    });

    const [pageIndex] = useQueryState("pageIndex", {
        defaultValue: "1",
        history: "push"
    });

    const [webPageIdFilter] = useQueryState("webPageId", {
        history: "push"
    });

    const [statusFilter] = useQueryState("isActive", {
        history: "push"
    });

    const [banners, setBanners] = useState<IBannerRes[]>([]);
    const [totalBanner, setTotalBanner] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [webPagesOptions, setWebPagesOptions] = useState<WebPageOption[]>([]);

    const fetchBanners = useCallback(async () => {
        setIsLoading(true);
        try {
            const filters = {
                pageSize: Number(pageSize),
                pageIndex: Number(pageIndex) - 1,
                ...(webPageIdFilter && {
                    webPageIds: Array.isArray(webPageIdFilter)
                        ? webPageIdFilter.join(",")
                        : webPageIdFilter
                }),
                ...(statusFilter && {
                    isActive: statusFilter[0] === "ACTIVE" ? true : false
                })
            };

            const data = await bannerService.getBanners(filters);
            setBanners(data.data);
            setTotalBanner(data.totalRecords);
        } catch (error) {
            setBanners([]);
            setTotalBanner(0);
        } finally {
            setIsLoading(false);
        }
    }, [pageSize, pageIndex, webPageIdFilter, statusFilter]);

    const fetchWebPages = async () => {
        try {
            const data = await pageService.getAllPage();
            const options = data.map((page) => ({
                label: page.name,
                value: page.id.toString()
            }));
            setWebPagesOptions(options);
        } catch (error) {}
    };

    useEffect(() => {
        fetchBanners();
    }, [fetchBanners]);

    useEffect(() => {
        fetchWebPages();
    }, []);

    if (webPagesOptions.length === 0) return null;
    return (
        <BannerTable
            data={banners}
            totalItems={totalBanner}
            pageIndex={Number(pageIndex)}
            pageSize={Number(pageSize)}
            isLoading={isLoading}
            columns={columns(
                Number(pageIndex),
                Number(pageSize),
                webPagesOptions,
                fetchBanners
            )}
            onReload={fetchBanners}
        />
    );
}
