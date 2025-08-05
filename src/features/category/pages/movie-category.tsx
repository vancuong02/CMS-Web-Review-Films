"use client";

import { useQueryState } from "nuqs";
import { useCallback, useEffect, useState } from "react";
import { MovieItemTable } from "../components/movie-item-tables";
import movieService, { TMovie } from "@/services/movie.service";
import { columns } from "../components/movie-item-tables/columns";
import { useParams, useRouter } from "next/navigation";
import categoryService from "@/services/category.service";
import { toast } from "sonner";

export default function MovieCategoryPage() {
    const params = useParams();
    const router = useRouter();
    const categoryId = Number(params.id);

    const [languageCode] = useQueryState("languageCode", {
        defaultValue: "en",
        history: "push",
        parse: (value) => value || "en"
    });
    const [pageSize] = useQueryState("pageSize", {
        defaultValue: "50",
        history: "push"
    });
    const [pageIndex] = useQueryState("pageIndex", {
        defaultValue: "1",
        history: "push"
    });
    const [nameFilter] = useQueryState("name", {
        history: "push"
    });

    const [statusFilter] = useQueryState("status", {
        history: "push"
    });

    const [movies, setMovies] = useState<TMovie[]>([]);
    const [totalMovies, setTotalMovies] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    const fetchData = useCallback(async () => {
        try {
            setIsLoading(true);
            const filters = {
                languageCode: languageCode || "en",
                pageSize: Number(pageSize),
                pageIndex: Number(pageIndex) - 1,
                name: nameFilter,
                status: statusFilter ? String(statusFilter) : undefined,
                noCategory: categoryId
            };

            if (statusFilter) {
                filters.status = String(statusFilter);
            }

            const response = await movieService.getMovies(filters);
            setMovies(response.data);
            setTotalMovies(response.totalRecords);
        } catch (error) {
            setMovies([]);
            setTotalMovies(0);
        } finally {
            setIsLoading(false);
        }
    }, [
        pageSize,
        pageIndex,
        languageCode,
        nameFilter,
        statusFilter,
        categoryId
    ]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleSave = async (selectedRows: TMovie[]) => {
        try {
            const body = {
                categoryId,
                videoIds: selectedRows.map((movie) => Number(movie.id))
            };
            await categoryService.fnAddMovieCategory(body);
            toast.success("Add movie to category successfully");
            router.push("/categories?tab=category");
        } catch (error: any) {
            toast.error("Failed to add movie to category. Please try again.");
        }
    };

    return (
        <MovieItemTable
            data={movies}
            totalItems={totalMovies}
            pageIndex={Number(pageIndex)}
            pageSize={Number(pageSize)}
            isLoading={isLoading}
            columns={columns(Number(pageIndex), Number(pageSize)) as any}
            onSave={handleSave as any}
        />
    );
}
