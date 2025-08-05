"use client";

import pageItemService from "@/services/page-item.service";
import { PageItem } from "@/types/page-item.type";
import { useQueryState } from "nuqs";
import { useCallback, useEffect, useState } from "react";
import { PageItemTable } from "../components/page-item-tables";
import { columns } from "../components/page-item-tables/columns";
import { SortModal } from "../components/sort-modal";
import pageService from "@/services/page.service";

type PageItemListingPage = {};

interface WebPageOption {
    label: string;
    value: string;
}

export default function PageItemListingPage({}: PageItemListingPage) {
    const [pageSize] = useQueryState("pageSize", {
        defaultValue: "50",
        history: "push"
    });
    const [languageCode] = useQueryState("languageCode", {
        defaultValue: "en",
        history: "push"
    });

    const [pageIndex] = useQueryState("pageIndex", {
        defaultValue: "1",
        history: "push"
    });

    const [nameFilter] = useQueryState("name", {
        history: "push"
    });

    const [webPageIdFilter] = useQueryState("webPageId", {
        history: "push"
    });

    const [styleIdFilter] = useQueryState("styleId", {
        history: "push"
    });

    const [itemTypeFilter] = useQueryState("itemType", {
        history: "push"
    });

    const [statusFilter] = useQueryState("isActive", {
        history: "push"
    });

    const [pageItems, setPageItems] = useState<PageItem[]>([]);
    const [totalPageItems, setTotalPageItems] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [showSortModal, setShowSortModal] = useState(false);
    const [webPagesOptions, setWebPagesOptions] = useState<WebPageOption[]>([]);

    const fetchPageItems = useCallback(async () => {
        setIsLoading(true);
        try {
            const filters: any = {
                pageSize: Number(pageSize),
                pageIndex: Number(pageIndex) - 1,
                languageCode: String(languageCode)
            };

            if (nameFilter) {
                filters.name = String(nameFilter);
            }

            if (webPageIdFilter) {
                filters.webPageId = Number(webPageIdFilter);
            }

            if (styleIdFilter) {
                filters.styleId = String(styleIdFilter);
            }

            if (itemTypeFilter) {
                filters.itemType = String(itemTypeFilter);
            }

            if (statusFilter) {
                filters.isActive = Array.isArray(statusFilter)
                    ? statusFilter[0]
                    : statusFilter;
            }

            const data = await pageItemService.getPageItems(filters);
            setPageItems(data.data);
            setTotalPageItems(data.totalRecords);
        } catch (error) {
            setPageItems([]);
            setTotalPageItems(0);
        } finally {
            setIsLoading(false);
        }
    }, [
        pageSize,
        pageIndex,
        languageCode,
        webPageIdFilter,
        styleIdFilter,
        itemTypeFilter,
        nameFilter,
        statusFilter
    ]);

    const fetchWebPages = useCallback(async () => {
        try {
            const data = await pageService.getAllPage();
            const options = data.map((page) => ({
                label: page.name,
                value: page.id.toString()
            }));
            setWebPagesOptions(options);
        } catch (error) {}
    }, []);

    const handleOpenSortModal = useCallback(() => {
        setShowSortModal(true);
    }, []);

    const handleSortSuccess = useCallback(() => {
        fetchPageItems();
    }, [fetchPageItems]);

    const getWebPageId = () => {
        return (
            pageItems[0]?.webPage?.id ||
            (webPageIdFilter ? Number(webPageIdFilter) : 1)
        );
    };

    useEffect(() => {
        fetchPageItems();
        fetchWebPages();
    }, [fetchPageItems, fetchWebPages]);

    return (
        <>
            <PageItemTable
                data={pageItems}
                totalItems={totalPageItems}
                pageIndex={Number(pageIndex)}
                pageSize={Number(pageSize)}
                isLoading={isLoading}
                onSort={handleOpenSortModal}
                isSorting={false}
                columns={columns(
                    Number(pageIndex),
                    Number(pageSize),
                    fetchPageItems,
                    webPagesOptions
                )}
                onReload={fetchPageItems}
            />

            <SortModal
                isOpen={showSortModal}
                onClose={() => setShowSortModal(false)}
                webPageId={getWebPageId()}
                onSuccess={handleSortSuccess}
            />
        </>
    );
}
