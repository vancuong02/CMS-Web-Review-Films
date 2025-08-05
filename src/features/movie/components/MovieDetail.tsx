"use client";

import Link from "next/link";
import Image from "next/image";
import { format } from "date-fns";
import { useParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import {
    BadgePlus,
    ClockArrowUp,
    Eye,
    FileText,
    Film,
    FolderKanban,
    Hash,
    MapPin,
    Play,
    Star,
    Tag,
    ThumbsUp,
    Users,
    Video
} from "lucide-react";
import movieService, {
    TMovieDetail,
    TMovieEpisode
} from "@/services/movie.service";
import { useCallback, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { IconClock } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { Separator } from "@/components/ui/separator";
import PreviewEpisodeDialog from "./PreviewEpisode";
import { formatNumber } from "@/lib/utils";

const RATING_STAR = 5;
export default function MovieDetail() {
    const params = useParams();
    const movieId = params.slug ? Number(params.slug) : null;
    const [episodes, setEpisodes] = useState<TMovieEpisode[]>([]);
    const [movieDetail, setMovieDetail] = useState<TMovieDetail | null>(null);
    const [isVideoOpen, setIsVideoOpen] = useState(false);
    const [episodePreview, setEpisodePreview] = useState<TMovieEpisode | null>(
        null
    );
    const [additionInformation, setAdditionInformation] = useState<any>(null);

    const fetchMovieDetail = useCallback(async () => {
        if (!movieId) return;
        try {
            const res = await movieService.getMovieDetail(movieId);
            setAdditionInformation(JSON.parse(res.additionInformation));
            setEpisodes(res.episodes.reverse());
            setMovieDetail(res);
        } catch (error) {}
    }, [movieId]);

    useEffect(() => {
        fetchMovieDetail();
    }, [fetchMovieDetail]);

    return (
        <div className='mx-auto w-full'>
            <div className='mb-6 space-y-2'>
                <Heading
                    title='Movie Detail'
                    description='View detail movie information'
                />
                <Separator />
            </div>

            <div className='grid h-[calc(100vh-200px)] grid-cols-1 gap-4 md:grid-cols-2 md:gap-6'>
                {/* Left */}
                <Card className='h-full overflow-y-auto'>
                    <CardContent>
                        <h3 className='mb-4 text-lg font-semibold'>
                            Movie Infomation
                        </h3>
                        <div className='mb-3 flex items-center gap-2'>
                            <Film className='h-6 w-6' />
                            <h2 className='text-2xl font-medium'>
                                {
                                    movieDetail?.translations.find(
                                        (item) => item.languageCode === "en"
                                    )?.title
                                }
                            </h2>
                        </div>
                        <div className='grid grid-cols-1 gap-y-4 sm:grid-cols-3 sm:gap-x-4'>
                            <div className='relative w-full overflow-hidden rounded-md'>
                                <Image
                                    width={2000}
                                    height={1000}
                                    priority
                                    alt={movieDetail?.slug || ""}
                                    src={
                                        movieDetail?.thumbnailUrl ||
                                        "/images/empty-image.jpg"
                                    }
                                    className='h-auto overflow-hidden rounded-md border shadow-lg'
                                />
                            </div>
                            <div className='relative col-span-2 w-full'>
                                <Image
                                    width={3000}
                                    height={1200}
                                    priority
                                    className='overflow-hidden rounded-md border shadow-lg sm:h-auto'
                                    alt={movieDetail?.slug || ""}
                                    src={
                                        movieDetail?.backdrop ||
                                        "/images/empty-image.jpg"
                                    }
                                />
                            </div>
                        </div>

                        <div className='my-4 flex flex-col justify-between gap-4 md:flex-row'>
                            <div className='space-y-2'>
                                <div className='flex flex-wrap gap-2'>
                                    <Badge
                                        variant={
                                            movieDetail?.isPremium
                                                ? "premium"
                                                : "default"
                                        }
                                        className='px-2 py-1'
                                    >
                                        {movieDetail?.isPremium
                                            ? "Premium"
                                            : "Free"}
                                    </Badge>

                                    {movieDetail?.status && (
                                        <Badge
                                            variant={
                                                movieDetail.status ===
                                                "published"
                                                    ? "success"
                                                    : "destructive"
                                            }
                                            className='px-2 py-1'
                                        >
                                            {movieDetail.status === "published"
                                                ? "Published"
                                                : "Unpublished"}
                                        </Badge>
                                    )}

                                    {movieDetail?.isSeries && (
                                        <Badge
                                            variant='outline'
                                            className='px-2 py-1'
                                        >
                                            {movieDetail?.seriesName
                                                ? "Series"
                                                : "Single"}
                                        </Badge>
                                    )}

                                    <Badge
                                        variant='default'
                                        className='px-2 py-1'
                                    >
                                        <IconClock className='h-3 w-3' />
                                        <span className='text-xs'>
                                            {movieDetail?.duration} minutes
                                        </span>
                                    </Badge>
                                </div>
                                {movieDetail?.publishedAt && (
                                    <div className='flex items-center gap-1 text-xs'>
                                        <ClockArrowUp className='h-3 w-3' />

                                        {format(
                                            new Date(movieDetail.publishedAt),
                                            "dd/MM/yyyy HH:mm:ss"
                                        )}
                                    </div>
                                )}
                            </div>
                            <div className='flex items-center gap-4'>
                                <div className='text-center'>
                                    <p className='text-muted-foreground flex items-center justify-center gap-1 text-xs'>
                                        <Star className='h-4 w-4' /> Rating
                                    </p>
                                    <p className='text-lg font-bold'>
                                        {movieDetail?.rating}/{RATING_STAR}
                                    </p>
                                </div>
                                <div className='text-center'>
                                    <p className='text-muted-foreground flex items-center justify-center gap-1 text-xs'>
                                        <Eye className='h-4 w-4' /> Views
                                    </p>
                                    <p className='text-lg font-bold'>
                                        {formatNumber(movieDetail?.viewCount)}
                                    </p>
                                </div>
                                <div className='text-center'>
                                    <p className='text-muted-foreground flex items-center justify-center gap-1 text-xs'>
                                        <ThumbsUp className='h-4 w-4' /> Votes
                                    </p>
                                    <p className='text-lg font-bold'>
                                        {formatNumber(movieDetail?.ratingCount)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <Separator />

                        <div className='mt-4 flex flex-col gap-4'>
                            {movieDetail?.tmdbMovieId && (
                                <div className='flex items-center gap-2'>
                                    <Hash className='h-3 w-3' />
                                    <span className='text-[15px] font-semibold'>
                                        TMDB ID:
                                    </span>

                                    <p className='text-muted-foreground text-sm'>
                                        {movieDetail.tmdbMovieId}
                                    </p>
                                </div>
                            )}
                            <div className='flex items-center gap-2'>
                                <FolderKanban className='h-3 w-3' />
                                <span className='text-[15px] font-semibold'>
                                    Categories:
                                </span>
                                <div className='mt-1 flex flex-wrap gap-2'>
                                    {movieDetail?.categories.map(
                                        (category, index) => (
                                            <Badge
                                                key={`${category.id}-${index}`}
                                                className='border-blue-200 bg-blue-50 text-blue-700'
                                            >
                                                {category.name}
                                            </Badge>
                                        )
                                    )}
                                </div>
                            </div>

                            <div className='flex items-center gap-2'>
                                <Tag className='h-3 w-3' />
                                <span className='text-[15px] font-semibold'>
                                    Genre:
                                </span>
                                <span className='text-[15px]'>
                                    {Array.isArray(additionInformation?.genres)
                                        ? additionInformation.genres
                                              .map(
                                                  (genre: { name: string }) =>
                                                      genre.name || ""
                                              )
                                              .filter(Boolean)
                                              .join(", ")
                                        : typeof additionInformation?.genres ===
                                            "string"
                                          ? additionInformation.genres
                                          : ""}
                                </span>
                            </div>

                            <div className='flex items-center gap-2'>
                                <Users className='h-3 w-3' />
                                <span className='text-[15px] font-semibold'>
                                    Cast:
                                </span>
                                <span className='text-[15px]'>
                                    {additionInformation?.casts || ""}
                                </span>
                            </div>

                            <div className='flex items-center gap-2'>
                                <Video className='h-3 w-3' />
                                <span className='text-[15px] font-semibold'>
                                    Director:
                                </span>
                                <span className='text-[15px]'>
                                    {additionInformation?.credits?.directors[0]
                                        ?.name || ""}
                                </span>
                            </div>
                            <div className='flex items-center gap-2'>
                                <MapPin className='h-3 w-3' />
                                <span className='text-[15px] font-semibold'>
                                    Production Countries:{" "}
                                </span>
                                <span className='text-[15px]'>
                                    {additionInformation
                                        ?.production_countries[0]?.name || ""}
                                </span>
                            </div>

                            <div>
                                <div className='flex items-center gap-2'>
                                    <FileText className='h-3 w-3' />
                                    <h3 className='text-[15px] font-semibold'>
                                        Description:
                                    </h3>
                                </div>

                                <div
                                    className='text-muted-foreground text-space text-sm'
                                    dangerouslySetInnerHTML={{
                                        __html:
                                            movieDetail?.translations?.[0]
                                                ?.description ||
                                            "No description available"
                                    }}
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className='h-full overflow-y-auto'>
                    <CardHeader className='flex flex-row items-center justify-between'>
                        <CardTitle className='text-lg'>
                            Episodes ({movieDetail?.episodes.length})
                        </CardTitle>

                        <Link
                            href={`/movie-management/episode/${movieDetail?.id}`}
                        >
                            <Button>
                                <BadgePlus className='mr-1 h-4 w-4' />
                                Add Episode
                            </Button>
                        </Link>
                    </CardHeader>
                    <CardContent>
                        <div className='space-y-4'>
                            {episodes.length === 0 ? (
                                <div className='flex flex-col items-center justify-center py-10'>
                                    <div className='bg-muted text-muted-foreground flex h-20 w-20 cursor-pointer items-center justify-center rounded-full'>
                                        <Play className='h-10 w-10 opacity-50' />
                                    </div>
                                    <h3 className='mt-4 text-lg font-medium'>
                                        No episodes yet
                                    </h3>
                                    <p className='text-muted-foreground mt-2 text-center text-sm'>
                                        This movie doesn&apos;t have any
                                        episodes available.
                                        <br />
                                        Episodes will appear here once they are
                                        added.
                                    </p>
                                </div>
                            ) : (
                                episodes.map((episode, index) => {
                                    const translation =
                                        episode.translations.find(
                                            (t) => t.languageCode === "en"
                                        );

                                    return (
                                        <div
                                            key={`${episode.id}-${index}`}
                                            className='item-center flex gap-4 rounded-lg border'
                                        >
                                            <div className='flex-1 space-y-2 p-2'>
                                                <div className='flex items-center justify-between gap-4'>
                                                    <div className='flex items-center space-x-2'>
                                                        <Play
                                                            className='text-primary h-5 w-5 cursor-pointer'
                                                            onClick={() => {
                                                                setEpisodePreview(
                                                                    episode
                                                                );
                                                                setIsVideoOpen(
                                                                    true
                                                                );
                                                            }}
                                                        />
                                                        <h3 className='line-clamp-1 font-medium'>
                                                            {translation?.title}
                                                        </h3>
                                                    </div>
                                                    <div className='flex items-center space-x-2'>
                                                        <Badge
                                                            variant={
                                                                episode.isPremium
                                                                    ? "premium"
                                                                    : "default"
                                                            }
                                                        >
                                                            {episode.isPremium
                                                                ? "Premium"
                                                                : "Free"}
                                                        </Badge>
                                                        <Badge
                                                            variant={
                                                                episode.status ===
                                                                "published"
                                                                    ? "success"
                                                                    : "destructive"
                                                            }
                                                        >
                                                            {episode.status ===
                                                            "published"
                                                                ? "Published"
                                                                : "Unpublished"}
                                                        </Badge>
                                                    </div>
                                                </div>

                                                <div className='text-muted-foreground flex items-center justify-between text-xs'>
                                                    <div className='flex items-center space-x-2'>
                                                        <Badge variant='default'>
                                                            <IconClock className='h-3 w-3' />
                                                            <span className='text-xs'>
                                                                {
                                                                    episode.duration
                                                                }{" "}
                                                                minutes
                                                            </span>
                                                        </Badge>

                                                        <Badge variant='outline'>
                                                            Part{" "}
                                                            {episode.seriesPart}
                                                        </Badge>
                                                    </div>
                                                    <div className='flex items-center space-x-1'>
                                                        <ClockArrowUp className='h-3.5 w-3.5' />
                                                        <span>
                                                            {format(
                                                                new Date(
                                                                    episode.publishedAt ||
                                                                        new Date()
                                                                ),
                                                                "dd/MM/yyyy HH:mm:ss"
                                                            )}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </CardContent>
                </Card>

                <PreviewEpisodeDialog
                    isOpen={isVideoOpen}
                    setIsOpen={setIsVideoOpen}
                    episodePreview={episodePreview}
                />
            </div>
        </div>
    );
}
