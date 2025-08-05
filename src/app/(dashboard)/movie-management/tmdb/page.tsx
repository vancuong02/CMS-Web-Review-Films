"use client";

import { useSearchParams } from "next/navigation";
import PageContainer from "@/components/layout/page-container";
import { MovieTmdb } from "@/features/movie/components/MovieTmdb";

export default function TmdbMoviePage() {
    const searchParams = useSearchParams();
    const tmdbMovieId = searchParams.get("id");

    return (
        <PageContainer>
            <MovieTmdb idMovie={tmdbMovieId} />
        </PageContainer>
    );
}
