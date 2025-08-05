"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { IconClock, IconStar } from "@tabler/icons-react";
import Image from "next/image";
import { IFavoriteRes } from "@/types/favorite.service";
import { Separator } from "@/components/ui/separator";

interface FavoritesDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    data: IFavoriteRes;
}

export const FavoritesDetailModal: React.FC<FavoritesDetailModalProps> = ({
    isOpen,
    onClose,
    data
}) => {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className='w-full overflow-hidden p-0 sm:max-w-[95vw] md:max-w-[90vw] lg:max-w-[85vw] xl:max-w-[1000px]'>
                <div className='flex h-[calc(100vh-4rem)] flex-col sm:h-[85vh]'>
                    <DialogHeader className='bg-background flex-none p-4 sm:p-6'>
                        <DialogTitle className='line-clamp-2 text-xl font-bold sm:text-2xl'>
                            {data.video.title}
                        </DialogTitle>
                    </DialogHeader>

                    <div className='flex-1 overflow-y-auto p-4 sm:p-6'>
                        <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
                            {/* Left Column - Video Info */}
                            <div className='space-y-4 lg:col-span-2'>
                                <div className='relative aspect-video w-full overflow-hidden rounded-xl shadow-lg'>
                                    <Image
                                        src={data.video.thumbnailUrl}
                                        alt={data.video.title}
                                        fill
                                        className='object-contain'
                                        priority
                                    />
                                </div>

                                <div className='flex flex-wrap items-center gap-2'>
                                    <Badge
                                        variant={
                                            data.isFavorite
                                                ? "success"
                                                : "destructive"
                                        }
                                        className='px-2 py-1'
                                    >
                                        <IconStar className='mr-1 h-3 w-3' />
                                        {data.isFavorite
                                            ? "Favorite"
                                            : "Not Favorite"}
                                    </Badge>
                                    <Badge
                                        variant={
                                            data.video.isPremium
                                                ? "default"
                                                : "warning"
                                        }
                                        className='px-2 py-1'
                                    >
                                        {data.video.isPremium
                                            ? "Premium"
                                            : "Free"}
                                    </Badge>
                                    <div className='bg-card flex items-center gap-1 rounded-full px-2 py-1'>
                                        <IconClock className='h-3 w-3' />
                                        <span className='text-xs'>
                                            {data.video.duration} minutes
                                        </span>
                                    </div>
                                </div>

                                <div className='bg-card rounded-xl p-4'>
                                    <div className='mb-3 flex items-center justify-between'>
                                        <h2 className='text-base font-semibold'>
                                            Description
                                        </h2>
                                        <div className='flex items-center gap-4'>
                                            <div className='text-center'>
                                                <p className='text-muted-foreground text-xs'>
                                                    Rating
                                                </p>
                                                <p className='text-lg font-bold'>
                                                    {data.video.rating}/10
                                                </p>
                                            </div>
                                            <div className='text-center'>
                                                <p className='text-muted-foreground text-xs'>
                                                    Views
                                                </p>
                                                <p className='text-lg font-bold'>
                                                    {data.video.viewCount}
                                                </p>
                                            </div>
                                            <div className='text-center'>
                                                <p className='text-muted-foreground text-xs'>
                                                    Votes
                                                </p>
                                                <p className='text-lg font-bold'>
                                                    {data.video.ratingCount}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <Separator className='mb-3' />
                                    <p className='text-muted-foreground text-sm'>
                                        {data.video.description}
                                    </p>
                                </div>
                            </div>

                            {/* Right Column - Favorite Info */}
                            <div className='space-y-4'>
                                <div className='bg-card rounded-xl p-4'>
                                    <h2 className='mb-3 text-base font-semibold'>
                                        Favorite Information
                                    </h2>
                                    <Separator className='mb-3' />

                                    <div className='space-y-3'>
                                        <div>
                                            <h3 className='text-muted-foreground text-xs'>
                                                Watch Duration
                                            </h3>
                                            <div className='mt-1 flex items-center gap-2'>
                                                <IconClock className='h-3 w-3' />
                                                <span className='text-sm'>
                                                    {Math.floor(
                                                        data.watchDuration / 60
                                                    )}
                                                    m {data.watchDuration % 60}s
                                                </span>
                                            </div>
                                        </div>

                                        <div>
                                            <h3 className='text-muted-foreground text-xs'>
                                                Created At
                                            </h3>
                                            <p className='mt-1 text-sm'>
                                                {new Date(
                                                    data.createdTime
                                                ).toLocaleString("vi-VN")}
                                            </p>
                                        </div>

                                        <div>
                                            <h3 className='text-muted-foreground text-xs'>
                                                Last Updated
                                            </h3>
                                            <p className='mt-1 text-sm'>
                                                {new Date(
                                                    data.lastUpdatedTime
                                                ).toLocaleString("vi-VN")}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className='bg-card rounded-xl p-4'>
                                    <h2 className='mb-3 text-base font-semibold'>
                                        Video Details
                                    </h2>
                                    <Separator className='mb-3' />

                                    <div className='space-y-3'>
                                        <div>
                                            <h3 className='text-muted-foreground text-xs'>
                                                Series
                                            </h3>
                                            <p className='mt-1 text-sm'>
                                                {data.video.isSeries
                                                    ? `Part ${data.video.seriesPart}`
                                                    : "Not a series"}
                                            </p>
                                        </div>

                                        <div>
                                            <h3 className='text-muted-foreground text-xs'>
                                                Published At
                                            </h3>
                                            <p className='mt-1 text-sm'>
                                                {new Date(
                                                    data.video.publishedAt
                                                ).toLocaleString("vi-VN")}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};
