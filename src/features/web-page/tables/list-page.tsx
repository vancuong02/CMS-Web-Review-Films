"use client";

import { PageTable } from ".";
import { columns } from "./columns";
import { useQueryState } from "nuqs";
import { useCallback, useEffect, useState } from "react";
import pageService, { IPageRes } from "@/services/page.service";
import SortPageModal from "../components/SortPageModal";
import CreatePageDialog from "../components/create-page-dialog";
import { TreeNode } from "@/components/ui/tree-select";
import categoryService from "@/services/category.service";

export default function ListingPage({
    isOpen,
    onClose
}: {
    isOpen: boolean;
    onClose: () => void;
}) {
    const [pageSize] = useQueryState("pageSize", {
        defaultValue: "50",
        history: "push"
    });

    const [pageIndex] = useQueryState("pageIndex", {
        defaultValue: "1",
        history: "push"
    });

    const [isLoading, setIsLoading] = useState(false);
    const [webPages, setWebPages] = useState<IPageRes[]>([]);
    const [totalPageItems, setTotalPageItems] = useState(0);
    const [showSortModal, setShowSortModal] = useState(false);
    const [categories, setCategories] = useState<TreeNode[]>([]);

    useEffect(() => {
        const fetchCategories = async () => {
            const params = {
                pageSize: 100,
                pageIndex: 0
            };
            const categories = await categoryService.getCategoryTree(params);

            const newData = categories.data.map((item) => ({
                id: String(item.code),
                code: item.code,
                label:
                    item.translations.find((item) => item.langCode === "en")
                        ?.name || "",
                children: item.list
                    ? item.list.map((child) => ({
                          id: String(child.code),
                          code: child.code,
                          label:
                              child.translations.find(
                                  (item) => item.langCode === "en"
                              )?.name || ""
                      }))
                    : []
            }));
            setCategories(newData);
        };
        fetchCategories();
    }, []);

    const fetchWebPages = useCallback(async () => {
        setIsLoading(true);
        try {
            const filters: any = {
                pageSize: Number(pageSize),
                pageIndex: Number(pageIndex) - 1
            };

            const data = await pageService.getListPage(filters);
            setWebPages(data.data);
            setTotalPageItems(data.totalRecords);
        } catch (error) {
            setWebPages([]);
            setTotalPageItems(0);
        } finally {
            setIsLoading(false);
        }
    }, [pageSize, pageIndex]);

    useEffect(() => {
        fetchWebPages();
    }, [fetchWebPages]);

    return (
        <>
            <PageTable
                data={webPages}
                totalItems={totalPageItems}
                pageIndex={Number(pageIndex)}
                pageSize={Number(pageSize)}
                isLoading={isLoading}
                onSort={() => setShowSortModal(true)}
                isSorting={false}
                columns={columns(
                    Number(pageIndex),
                    Number(pageSize),
                    categories,
                    fetchWebPages
                )}
                onReload={fetchWebPages}
            />

            {showSortModal && (
                <SortPageModal
                    webPages={webPages}
                    isLoading={isLoading}
                    isOpen={showSortModal}
                    fetchWebPages={fetchWebPages}
                    onClose={() => setShowSortModal(false)}
                />
            )}

            <CreatePageDialog
                open={isOpen}
                onClose={onClose}
                length={webPages.length}
                categories={categories}
                fetchWebPages={fetchWebPages}
            />
        </>
    );
}
