"use client";

import { Heading } from "@/components/ui/heading";
import { Separator } from "@/components/ui/separator";
import PageContainer from "@/components/layout/page-container";
import MovieListPage from "@/features/category-movie/tables/movie-list";

export default function ListMovieCategoryPage() {
    return (
        <PageContainer scrollable={false}>
            <div className='flex flex-1 flex-col space-y-4'>
                <div className='flex items-start justify-between'>
                    <Heading
                        title='Movies'
                        description='Manage movies category'
                    />
                </div>
                <Separator />

                <MovieListPage />
            </div>
        </PageContainer>
    );
}
