"use client";

import { useQueryState } from "nuqs";
import { useCallback, useEffect, useState } from "react";
import categoryService from "@/services/category.service";
import { categoryColumns } from "../components/category-item-tables/columns";
import { CategoryTable } from "../components/category-item-tables";
import {
    flattenCategoryData,
    FlatCategoryRow
} from "@/utils/flattenCategoryData";

export default function CategoryListingPage() {
    const [pageSize] = useQueryState("pageSize", {
        defaultValue: "50",
        history: "push"
    });

    const [pageIndex] = useQueryState("pageIndex", {
        defaultValue: "0",
        history: "push"
    });

    const [category, setCategory] = useState<FlatCategoryRow[]>([]);
    const [totalCategory, setTotalCategory] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    const fetchData = useCallback(async () => {
        try {
            setIsLoading(true);
            const filters = {
                pageSize: Number(pageSize),
                pageIndex: Number(pageIndex)
            };
            const response = await categoryService.getCategoryTree(filters);

            if (response?.data) {
                const flat = flattenCategoryData(response.data);
                setCategory(flat);
                setTotalCategory(response.totalRecords || flat.length);
            } else {
                setCategory([]);
                setTotalCategory(0);
            }
        } catch (error) {
            setCategory([]);
            setTotalCategory(0);
        } finally {
            setIsLoading(false);
        }
    }, [pageSize, pageIndex]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    return (
        <CategoryTable
            data={category}
            totalItems={totalCategory}
            pageIndex={Number(pageIndex)}
            pageSize={Number(pageSize)}
            isLoading={isLoading}
            columns={(expanded, handleToggle) =>
                categoryColumns(
                    expanded,
                    handleToggle,
                    Number(pageIndex),
                    Number(pageSize),
                    fetchData
                )
            }
            onReload={fetchData}
        />
    );
}
