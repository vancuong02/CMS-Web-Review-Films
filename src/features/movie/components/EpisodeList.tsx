"use client";

import { Pencil, X, Plus, Play } from "lucide-react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger
} from "@/components/ui/alert-dialog";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import movieService, { TMovieEpisode } from "@/services/movie.service";
import EpisodeSingleDialog from "./EpisodeSingleDialog";
import { Heading } from "@/components/ui/heading";
import PreviewEpisodeDialog from "./PreviewEpisode";

export default function EpisodeList() {
    const router = useRouter();
    const params = useParams();
    const searchParams = useSearchParams();
    const movieId = params?.slug;
    const isEpisode = searchParams.get("episode") === "true";
    const [isVideoOpen, setIsVideoOpen] = useState(false);
    const [episodePreview, setEpisodePreview] = useState<TMovieEpisode | null>(
        null
    );

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [episodes, setEpisodes] = useState<TMovieEpisode[]>([]);
    const [indexEpisodeEditor, setIndexEpisodeEditor] = useState<number | null>(
        null
    );
    const [episodeEditor, setEpisodeEditor] = useState<TMovieEpisode | null>(
        null
    );
    const [isDeleting, setIsDeleting] = useState(false);

    const fetchMovieDetails = useCallback(async () => {
        if (!movieId) return;
        try {
            const res = await movieService.getMovieDetail(Number(movieId));
            setEpisodes([...res.episodes].sort((a, b) => b.id - a.id));
        } catch (error) {
            toast.error("Failed to fetch movie details");
        }
    }, [movieId]);
    useEffect(() => {
        fetchMovieDetails();
    }, [fetchMovieDetails]);

    const handleRemoveEpisode = async (episodeId: number) => {
        try {
            setIsDeleting(true);
            await movieService.deteleEpisode(episodeId);
            toast.success("Episode deleted successfully");
            fetchMovieDetails();
        } catch (error) {
            toast.error("Failed to delete episode");
        } finally {
            setIsDeleting(false);
        }
    };

    const onClose = () => {
        setIsDialogOpen(false);
        setEpisodeEditor(null);
        setIndexEpisodeEditor(null);
        const currentParams = new URLSearchParams(searchParams.toString());
        currentParams.delete("episode");
        const newUrl =
            window.location.pathname +
            (currentParams.toString() ? `?${currentParams.toString()}` : "");
        router.replace(newUrl);
    };

    return (
        <div className='w-full space-y-4 rounded-lg border p-6'>
            <div className='flex items-center justify-between'>
                <Heading
                    title='Episodes'
                    description='Manage your movie episodes'
                />
                <Button
                    type='button'
                    onClick={() => {
                        setIsDialogOpen(true);
                    }}
                    size='sm'
                >
                    <Plus className='mr-1 h-4 w-4' />
                    Add Episode
                </Button>
            </div>

            {episodes.length === 0 ? (
                <div className='flex flex-col items-center justify-center rounded-md border border-dashed p-8'>
                    <div className='text-muted-foreground mb-2'>
                        <svg
                            xmlns='http://www.w3.org/2000/svg'
                            width='24'
                            height='24'
                            viewBox='0 0 24 24'
                            fill='none'
                            stroke='currentColor'
                            strokeWidth='2'
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            className='mb-2 h-12 w-12'
                        >
                            <path d='m10 7 5 3-5 3Z' />
                            <rect width='20' height='14' x='2' y='3' rx='2' />
                            <path d='M12 17v4' />
                            <path d='M8 21h8' />
                        </svg>
                    </div>
                    <p className='text-muted-foreground text-center'>
                        No episodes added yet
                    </p>
                    <p className='text-muted-foreground text-center text-sm'>
                        Click the Add Episode button to add a new episode
                    </p>
                </div>
            ) : (
                <div className='space-y-2'>
                    {episodes.map((episode, index) => (
                        <div
                            key={episode.id}
                            className='flex items-center justify-between gap-4 rounded-md border px-5 py-3'
                        >
                            <div className='flex-1 space-y-2'>
                                <div className='flex items-center gap-2'>
                                    <Play
                                        className='h-4 w-4 cursor-pointer'
                                        onClick={() => {
                                            setIsVideoOpen(true);
                                            setEpisodePreview(episode);
                                        }}
                                    />
                                    <h4 className='line-clamp-1 font-medium'>
                                        {episode.translations.find(
                                            (item) => item.languageCode === "en"
                                        )?.title || ""}
                                    </h4>
                                </div>
                                {/* <p className='text-muted-foreground truncate text-sm'>
                                    {episode.videoUrl ? (
                                        <a
                                            href={episode.videoUrl}
                                            target='_blank'
                                            rel='noopener noreferrer'
                                            className='inline-block max-w-[200px] overflow-hidden text-sm text-ellipsis whitespace-nowrap text-blue-600 hover:text-blue-800 hover:underline xl:max-w-[400px]'
                                            title={episode.videoUrl}
                                        >
                                            {episode.videoUrl}
                                        </a>
                                    ) : (
                                        <p className='text-muted-foreground text-sm'>
                                            No video URL
                                        </p>
                                    )}
                                </p> */}
                                <div className='text-muted-foreground flex flex-col gap-2'>
                                    <div className='flex items-center gap-2 text-sm'>
                                        <Badge className='border-blue-200 bg-blue-50 text-blue-700'>
                                            Part {episode.seriesPart}
                                        </Badge>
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
                                                episode.status === "published"
                                                    ? "success"
                                                    : "destructive"
                                            }
                                        >
                                            {episode.status === "published"
                                                ? "Published"
                                                : "Unpublished"}
                                        </Badge>
                                    </div>
                                </div>
                            </div>
                            <div className='flex flex-col space-y-2'>
                                <Button
                                    type='button'
                                    variant='ghost'
                                    size='sm'
                                    onClick={() => {
                                        setIsDialogOpen(true);
                                        setEpisodeEditor(episode);
                                        setIndexEpisodeEditor(index + 1);
                                    }}
                                >
                                    <Pencil className='h-4 w-4' />
                                </Button>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button
                                            variant='ghost'
                                            size='sm'
                                            disabled={isDeleting}
                                        >
                                            <X className='h-4 w-4' />
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>
                                                Are you sure you want to delete
                                                this episode?
                                            </AlertDialogTitle>
                                            <AlertDialogDescription>
                                                This action cannot be undone.
                                                This will permanently delete the
                                                episode and remove it from our
                                                servers.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>
                                                Cancel
                                            </AlertDialogCancel>
                                            <AlertDialogAction
                                                onClick={() =>
                                                    handleRemoveEpisode(
                                                        episode.id
                                                    )
                                                }
                                                className='bg-destructive text-destructive-foreground hover:bg-destructive/90'
                                            >
                                                Delete
                                            </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <PreviewEpisodeDialog
                isOpen={isVideoOpen}
                setIsOpen={setIsVideoOpen}
                episodePreview={episodePreview}
            />

            <EpisodeSingleDialog
                videoId={movieId as string}
                episodeId={episodeEditor?.id as unknown as string}
                data={episodeEditor}
                onClose={onClose}
                length={episodes.length}
                isOpen={isDialogOpen || isEpisode}
                episodesArray={episodes}
                indexEpisodeEditor={indexEpisodeEditor}
                fetchEpisodes={fetchMovieDetails}
            />
        </div>
    );
}
