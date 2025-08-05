"use client";

import { useSearchParams } from "next/navigation";
import PageContainer from "@/components/layout/page-container";
import { ConfigTmdbTv } from "@/features/movie/components/ConfigTmdbTv";

export default function ConfigTmdbMoviePage() {
    const searchParams = useSearchParams();
    const tmdbMovieId = searchParams.get("id");

    return (
        <PageContainer>
            <ConfigTmdbTv idMovie={tmdbMovieId} />
        </PageContainer>
    );
}
