"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

import {
    CalendarIcon,
    Clock,
    Film,
    Globe,
    Info,
    Save,
    Star,
    Users,
    X
} from "lucide-react";
import movieService, { TMDBMovieTv } from "@/services/movie.service";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Heading } from "@/components/ui/heading";
import { SelectSeparator } from "@/components/ui/select";

interface MovieTmdbProps {
    idMovie: string | null;
}

export const ConfigTmdbTv: React.FC<MovieTmdbProps> = ({ idMovie }) => {
    const router = useRouter();
    const [error, setError] = useState(false);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [movieTmdb, setMovieTmdb] = useState<TMDBMovieTv | null>(null);

    const fetchMovieTmdb = useCallback(async () => {
        if (!idMovie) {
            setLoading(false);
            setError(true);
            return;
        }

        try {
            const response = await movieService.getMovieTmdbTv(idMovie);
            setMovieTmdb(response);
            setError(false);
        } catch (error) {
            setError(true);
        } finally {
            setLoading(false);
        }
    }, [idMovie]);

    useEffect(() => {
        fetchMovieTmdb();
    }, [fetchMovieTmdb]);

    const formatRuntime = (minutes: number) => {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours}h ${mins}m`;
    };

    const getImageUrl = (path: string) => {
        if (!path) return "";
        return `https://image.tmdb.org/t/p/w500${path}`;
    };

    if (loading) {
        return (
            <div className='flex h-60 w-full items-center justify-center'>
                <div className='text-center'>
                    <div className='border-primary mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-t-transparent'></div>
                    <p>Loading data...</p>
                </div>
            </div>
        );
    }

    if (error || !idMovie || !movieTmdb) {
        return (
            <div className='bg-muted/30 flex w-full flex-col items-center justify-center rounded-lg p-8'>
                <div className='text-center'>
                    <Info className='text-muted-foreground mx-auto mb-4 h-12 w-12' />
                    <h3 className='mb-2 text-xl font-semibold'>
                        Movie Data Not Found
                    </h3>
                    <p className='text-muted-foreground mb-6'>
                        Unable to load movie data from TMDB with ID:{" "}
                        {idMovie || "undefined"}
                    </p>
                    <Button
                        variant='outline'
                        onClick={() => router.push("/movie-management")}
                    >
                        Go Back
                    </Button>
                </div>
            </div>
        );
    }

    const handleSaveMovieTmdb = async () => {
        setIsSubmitting(true);
        try {
            await movieService.saveMovieTmdbTv(idMovie);
            router.push(`/movie-management`);
            toast.success("Movie saved successfully");
        } catch (error) {
            toast.error((error as any).message || "Failed to save movie");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className='w-full space-y-6'>
            <div className='space-y-4'>
                <Heading
                    title='Preview Movie'
                    description='View and manage movie information from TMDB'
                />
                <SelectSeparator />
            </div>

            <div>
                {movieTmdb.backdrop_path ? (
                    <div
                        className='relative mb-6 h-64 w-full overflow-hidden rounded-lg bg-cover bg-center md:h-80'
                        style={{
                            backgroundImage: `url(${getImageUrl(
                                movieTmdb.backdrop_path
                            )})`
                        }}
                    >
                        <div className='absolute inset-0 bg-black/60'></div>
                        <div className='absolute inset-0 flex items-end p-6'>
                            {movieTmdb.poster_path && (
                                <div className='mr-6 hidden md:block'>
                                    <Image
                                        width={1060}
                                        height={600}
                                        src={getImageUrl(movieTmdb.poster_path)}
                                        alt={movieTmdb.original_name}
                                        className='h-48 w-32 rounded-md object-cover shadow-lg'
                                    />
                                </div>
                            )}
                            <div className='flex-1 text-white'>
                                <h1 className='text-2xl font-bold'>
                                    {movieTmdb.original_name}
                                </h1>
                                {movieTmdb.tagline && (
                                    <p className='mt-1 text-gray-300 italic'>
                                        {movieTmdb.tagline}
                                    </p>
                                )}
                                <div className='mt-2 flex items-center gap-3'>
                                    <Badge
                                        variant='default'
                                        className='bg-yellow-500/80 text-white'
                                    >
                                        <Star className='h-3 w-3' />{" "}
                                        {movieTmdb.vote_average.toFixed(1)}
                                    </Badge>
                                    <Badge
                                        variant='default'
                                        className='bg-blue-500/80 text-white'
                                    >
                                        <Users className='h-3 w-3' />{" "}
                                        {movieTmdb.vote_count.toLocaleString()}
                                    </Badge>
                                    {movieTmdb?.release_date && (
                                        <Badge
                                            variant='default'
                                            className='bg-green-500/80 text-white'
                                        >
                                            <CalendarIcon className='h-3 w-3' />{" "}
                                            {movieTmdb.release_date}
                                        </Badge>
                                    )}
                                    {movieTmdb.runtime && (
                                        <Badge
                                            variant='default'
                                            className='bg-purple-500/80 text-white'
                                        >
                                            <Clock className='h-3 w-3' />{" "}
                                            {formatRuntime(movieTmdb.runtime)}
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className='bg-gray-100 p-6 dark:bg-gray-800'>
                        <h1 className='text-2xl font-bold'>
                            {movieTmdb.original_name}
                        </h1>
                        {movieTmdb.tagline && (
                            <p className='mt-1 text-gray-500 italic dark:text-gray-400'>
                                {movieTmdb.tagline}
                            </p>
                        )}
                    </div>
                )}
            </div>

            <Tabs defaultValue='overview' className='w-full'>
                <TabsList className='mb-4'>
                    <TabsTrigger value='overview'>Overview</TabsTrigger>
                    <TabsTrigger value='production'>Production</TabsTrigger>
                </TabsList>

                {/* Overview Tab */}
                <TabsContent value='overview' className='space-y-6'>
                    <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
                        <Card>
                            <CardHeader>
                                <CardTitle className='flex items-center gap-2'>
                                    <Info className='h-5 w-5' /> Introduction
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {movieTmdb.overview ? (
                                    <p>{movieTmdb.overview}</p>
                                ) : (
                                    <p className='text-gray-500 italic dark:text-gray-400'>
                                        No introduction information available
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle>Detail Information</CardTitle>
                            </CardHeader>
                            <CardContent className='space-y-4'>
                                <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                                    <div className='space-y-2'>
                                        <div className='grid grid-cols-2 gap-2 text-sm'>
                                            <span className='text-gray-500 dark:text-gray-400'>
                                                TMDB ID:
                                            </span>
                                            <span className='font-semibold'>
                                                {movieTmdb.id || "None"}
                                            </span>
                                            <span className='text-gray-500 dark:text-gray-400'>
                                                Original Name:
                                            </span>
                                            <span>
                                                {movieTmdb.original_name}
                                            </span>

                                            {/* <span className='text-gray-500 dark:text-gray-400'>
                                                Original Language:
                                            </span>
                                            <span>
                                                {movieTmdb.original_language.toUpperCase()}
                                            </span>

                                            <span className='text-gray-500 dark:text-gray-400'>
                                                Status:
                                            </span>
                                            <span>{movieTmdb.status}</span>

                                            <span className='text-gray-500 dark:text-gray-400'>
                                                Popularity:
                                            </span>
                                            <span>
                                                {movieTmdb.popularity.toFixed(
                                                    2
                                                )}
                                            </span> */}

                                            {/* <span className='text-gray-500 dark:text-gray-400'>
                                                Adult Content:
                                            </span>
                                            <span>
                                                {movieTmdb.adult ? "Yes" : "No"}
                                            </span>

                                            <span className='text-gray-500 dark:text-gray-400'>
                                                Video:
                                            </span>
                                            <span>
                                                {movieTmdb.video ? "Yes" : "No"}
                                            </span> */}
                                        </div>
                                    </div>
                                </div>

                                <Separator />

                                <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                                    <div className='space-y-2'>
                                        <h3 className='font-medium'>
                                            Spoken Languages
                                        </h3>
                                        <div className='flex flex-wrap gap-2'>
                                            {movieTmdb.spoken_languages.length >
                                            0 ? (
                                                movieTmdb.spoken_languages.map(
                                                    (lang) => (
                                                        <Badge
                                                            key={lang.iso_639_1}
                                                            variant='outline'
                                                            className='flex items-center gap-1'
                                                        >
                                                            <Globe className='h-3 w-3' />
                                                            {lang.english_name}{" "}
                                                            ({lang.iso_639_1})
                                                        </Badge>
                                                    )
                                                )
                                            ) : (
                                                <p className='text-gray-500 italic dark:text-gray-400'>
                                                    No language information
                                                    available
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className='space-y-2'>
                                        <h3 className='font-medium'>Genres</h3>
                                        <div className='flex flex-wrap gap-2'>
                                            {movieTmdb.genres.length > 0 ? (
                                                movieTmdb.genres.map(
                                                    (genre) => (
                                                        <Badge key={genre.id}>
                                                            {genre.name}
                                                        </Badge>
                                                    )
                                                )
                                            ) : (
                                                <p className='text-gray-500 italic dark:text-gray-400'>
                                                    No genre information
                                                    available
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                {/* Production Tab */}
                <TabsContent value='production' className='space-y-6'>
                    <Card>
                        <CardHeader>
                            <CardTitle>Production Companies</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {movieTmdb.production_companies.length > 0 ? (
                                <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3'>
                                    {movieTmdb.production_companies.map(
                                        (company) => (
                                            <div
                                                key={company.id}
                                                className='flex flex-col items-center rounded-lg border p-4 text-center'
                                            >
                                                {company.logo_path ? (
                                                    <div className='mb-3 flex h-16 items-center justify-center'>
                                                        <Image
                                                            width={100}
                                                            height={64}
                                                            src={getImageUrl(
                                                                company.logo_path
                                                            )}
                                                            alt={company.name}
                                                            className='max-h-16 w-auto'
                                                        />
                                                    </div>
                                                ) : (
                                                    <div className='mb-3 flex h-16 items-center justify-center text-gray-400'>
                                                        <Film className='h-10 w-10' />
                                                    </div>
                                                )}
                                                <h3 className='font-medium'>
                                                    {company.name}
                                                </h3>
                                                <p className='text-sm text-gray-500 dark:text-gray-400'>
                                                    {company.origin_country}
                                                </p>
                                            </div>
                                        )
                                    )}
                                </div>
                            ) : (
                                <p className='text-gray-500 italic dark:text-gray-400'>
                                    No production company information available
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    <div className='grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6'>
                        <Card>
                            <CardHeader>
                                <CardTitle>Production Countries</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {movieTmdb.production_countries.length > 0 ? (
                                    <div className='flex flex-wrap gap-2'>
                                        {movieTmdb.production_countries.map(
                                            (country) => (
                                                <Badge
                                                    key={country.iso_3166_1}
                                                    className='flex items-center gap-1'
                                                >
                                                    {country.name} (
                                                    {country.iso_3166_1})
                                                </Badge>
                                            )
                                        )}
                                    </div>
                                ) : (
                                    <p className='text-gray-500 italic dark:text-gray-400'>
                                        No production country information
                                        available
                                    </p>
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Origin Countries</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {movieTmdb.origin_country &&
                                movieTmdb.origin_country.length > 0 ? (
                                    <div className='flex flex-wrap gap-2'>
                                        {movieTmdb.origin_country.map(
                                            (country) => (
                                                <Badge key={country}>
                                                    {country}
                                                </Badge>
                                            )
                                        )}
                                    </div>
                                ) : (
                                    <p className='text-gray-500 italic dark:text-gray-400'>
                                        No origin country information available
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>
            </Tabs>

            <div className='mb-4 flex justify-end gap-2'>
                <Button
                    type='button'
                    variant='outline'
                    disabled={isSubmitting}
                    className='w-fit px-8 py-5'
                    onClick={() => router.push("/system/banners")}
                >
                    <X className='mr-1 h-4 w-4' />
                    Cancel
                </Button>
                <Button
                    disabled={isSubmitting}
                    onClick={handleSaveMovieTmdb}
                    className='w-fit px-8 py-5'
                >
                    <Save className='mr-1 h-4 w-4' />
                    Save
                </Button>
            </div>
        </div>
    );
};
