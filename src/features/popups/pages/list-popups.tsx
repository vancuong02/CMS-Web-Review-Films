"use client";

import { useQueryState } from "nuqs";
import { useCallback, useEffect, useState } from "react";
import { columns } from "../components/popups-item-tables";
import { PopupTable } from "../components/popups-item-tables";
import { IPopup } from "@/types/popup.type";
import popupService, { WebPageOption } from "@/services/popup.service";
import pageService from "@/services/page.service";

type PopupListingPage = {};

export default function PopupListingPage({}: PopupListingPage) {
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

    const [isActiveFilter] = useQueryState("isActive", {
        defaultValue: "",
        history: "push"
    });

    const [popups, setPopups] = useState<IPopup[]>([]);
    const [totalPopups, setTotalPopups] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [webPagesOptions, setWebPagesOptions] = useState<WebPageOption[]>([]);

    const fetchData = useCallback(async () => {
        try {
            setIsLoading(true);
            const filters: any = {
                pageSize: Number(pageSize),
                pageIndex: Number(pageIndex) - 1,
                languageCode: "en",
                ...(webPageIdFilter && {
                    webPageIds: Array.isArray(webPageIdFilter)
                        ? webPageIdFilter.join(",")
                        : webPageIdFilter
                })
            };

            if (isActiveFilter) {
                const isActiveValue = Array.isArray(isActiveFilter)
                    ? isActiveFilter[0]
                    : isActiveFilter;
                filters.isActive = isActiveValue === "true";
            }

            const data = await popupService.getPopups(filters);
            setPopups(data.data);
            setTotalPopups(data.totalRecords);
        } catch (error) {
            setPopups([]);
            setTotalPopups(0);
        } finally {
            setIsLoading(false);
        }
    }, [pageSize, pageIndex, webPageIdFilter, isActiveFilter]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const fetchWebPages = async () => {
        setIsLoading(true);
        try {
            const data = await pageService.getAllPage();
            const options = data.map((page) => ({
                label: page.name,
                value: page.id.toString()
            }));
            setWebPagesOptions(options);
        } catch (error) {
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchWebPages();
    }, []);

    if (webPagesOptions.length === 0) return null;

    return (
        <PopupTable
            data={popups}
            totalItems={totalPopups}
            pageIndex={Number(pageIndex)}
            pageSize={Number(pageSize)}
            isLoading={isLoading}
            columns={columns(
                Number(pageIndex),
                Number(pageSize),
                webPagesOptions,
                fetchData
            )}
            onReload={fetchData}
        />
    );
}
