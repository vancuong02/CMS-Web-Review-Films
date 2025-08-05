"use client";

import { MovieTable } from ".";
import { columns } from "./columns";
import { useQueryState } from "nuqs";
import { ICategoryTree } from "@/types/category.type";
import { useCallback, useEffect, useState } from "react";
import categoryService from "@/services/category.service";
import movieService, { TMovie } from "@/services/movie.service";

export default function MovieListPage() {
    const [pageSize] = useQueryState("pageSize", {
        defaultValue: "50",
        history: "push"
    });
    const [categoriesFilter] = useQueryState("categories", {
        defaultValue: "",
        history: "push"
    });
    const [statusFilter] = useQueryState("status", {
        defaultValue: "",
        history: "push"
    });

    const [pageIndex] = useQueryState("pageIndex", {
        defaultValue: "1",
        history: "push"
    });

    const [tmdbFilter] = useQueryState("tmbdMovieId", {
        defaultValue: "",
        history: "push"
    });

    const [nameFilter] = useQueryState("name", {
        defaultValue: "",
        history: "push"
    });

    const [movies, setMovies] = useState<TMovie[]>([]);
    const [totalRecord, setTotalRecord] = useState(0);
    const [isLoading, setIsLoading] = useState(false);

    const fetchMovies = useCallback(async () => {
        setIsLoading(true);
        try {
            const filters = {
                pageSize: Number(pageSize),
                pageIndex: Number(pageIndex) - 1,
                ...(categoriesFilter && {
                    categoryId: Array.isArray(categoriesFilter)
                        ? categoriesFilter.join(",")
                        : categoriesFilter
                }),
                ...(tmdbFilter && { tmbdMovieId: Number(tmdbFilter) }),
                ...(statusFilter && {
                    status: Array.isArray(statusFilter)
                        ? statusFilter[0]
                        : statusFilter
                }),
                ...(nameFilter && { name: nameFilter })
            };
            const data = await movieService.getMovies(filters);
            setMovies(data.data);
            setTotalRecord(data.totalRecords);
        } catch (error) {
            setMovies([]);
            setTotalRecord(0);
        } finally {
            setIsLoading(false);
        }
    }, [
        pageSize,
        pageIndex,
        categoriesFilter,
        tmdbFilter,
        statusFilter,
        nameFilter
    ]);

    useEffect(() => {
        fetchMovies();
    }, [fetchMovies]);

    const [categories, setCategories] = useState<ICategoryTree[]>([]);

    useEffect(() => {
        const fetchCategories = async () => {
            const params = {
                pageSize: 100,
                pageIndex: 0
            };
            const categories = await categoryService.getCategoryTree(params);

            setCategories(categories.data);
        };
        fetchCategories();
    }, []);

    const dataCategoriesFilter =
        categories?.length > 0
            ? categories.reduce(
                  (
                      acc: Array<{ value: string; label: string }>,
                      category: ICategoryTree
                  ) => {
                      // Thêm category cha
                      acc.push({
                          value: String(category.id),
                          label:
                              category.translations.find(
                                  (t) => t.langCode === "en"
                              )?.name || category.code
                      });

                      // Thêm tất cả category con
                      if (category.list) {
                          const flattenCategories = (
                              items: ICategoryTree[]
                          ): ICategoryTree[] => {
                              return items.reduce(
                                  (acc: ICategoryTree[], item) => {
                                      acc.push(item);
                                      if (item.list && item.list.length > 0) {
                                          acc.push(
                                              ...flattenCategories(item.list)
                                          );
                                      }
                                      return acc;
                                  },
                                  []
                              );
                          };

                          const flatChildren = flattenCategories(category.list);
                          flatChildren.forEach((child) => {
                              acc.push({
                                  value: String(child.id),
                                  label:
                                      child.translations.find(
                                          (t) => t.langCode === "en"
                                      )?.name || child.code
                              });
                          });
                      }

                      return acc;
                  },
                  []
              )
            : [];

    if (dataCategoriesFilter.length === 0) return null;

    return (
        <MovieTable
            data={movies}
            totalItems={totalRecord}
            pageIndex={Number(pageIndex)}
            pageSize={Number(pageSize)}
            isLoading={isLoading}
            columns={columns(
                Number(pageIndex),
                Number(pageSize),
                dataCategoriesFilter,
                fetchMovies
            )}
            onReload={fetchMovies}
        />
    );
}
