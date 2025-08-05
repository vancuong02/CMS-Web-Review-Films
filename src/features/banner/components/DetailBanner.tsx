"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import Image from "next/image";
import { IconCalendar, IconExternalLink, IconMovie } from "@tabler/icons-react";
import { IBannerRes } from "@/services/banner.service";

interface BannerDetailProps {
    isOpen: boolean;
    onClose: () => void;
    banner: IBannerRes;
}

export const BannerDetailDialog: React.FC<BannerDetailProps> = ({
    isOpen,
    onClose,
    banner
}) => {
    if (!banner) return null;

    const formatDate = (dateString?: string) => {
        if (!dateString) return "Unlimited";
        return new Date(dateString).toLocaleDateString("vi-VN", {
            year: "numeric",
            month: "long",
            day: "numeric"
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className='max-w-5xl min-w-3xl overflow-hidden px-8 py-6'>
                <div className='space-y-4'>
                    <DialogHeader className='bg-background flex-none'>
                        <DialogTitle className='text-xl font-semibold sm:text-2xl'>
                            Banner Detail{" "}
                            {/* <span className='text-blue-600'>#{banner.id}</span> */}
                        </DialogTitle>
                    </DialogHeader>

                    {/* <Separator /> */}

                    <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
                        {/* Left Column - Banner Image */}
                        <div className='space-y-4'>
                            <div className='relative aspect-video w-full overflow-hidden rounded-xl border shadow-sm'>
                                <Image
                                    src={banner.imageUrl}
                                    alt={`Banner #${banner.id}`}
                                    fill
                                    className='object-cover'
                                    priority
                                />
                            </div>
                        </div>

                        {/* Right Column - Banner Info */}
                        <div className='space-y-4 rounded-xl border shadow'>
                            <div className='p-4'>
                                <div className='space-y-4'>
                                    <div className='flex items-center justify-between'>
                                        <p>
                                            {" "}
                                            ID:{" "}
                                            <span className='font-semibold'>
                                                {banner.id}
                                            </span>
                                        </p>
                                        <Badge
                                            variant={
                                                banner.isActive
                                                    ? "success"
                                                    : "destructive"
                                            }
                                            className='px-2 py-1'
                                        >
                                            {banner.isActive
                                                ? "ACTIVE"
                                                : "INACTIVE"}
                                        </Badge>
                                    </div>

                                    <Separator />

                                    <p className='text-base'>
                                        <span className='text-muted-foreground text-sm font-medium'>
                                            Display order:
                                        </span>{" "}
                                        <span className='font-semibold'>
                                            {banner.order}
                                        </span>
                                    </p>

                                    <Separator />

                                    <p className='text-base'>
                                        <span className='text-muted-foreground text-sm font-medium'>
                                            Web Page:
                                        </span>{" "}
                                        <span className='font-semibold'>
                                            {banner.webPageId?.name}
                                        </span>
                                    </p>

                                    <Separator />

                                    {banner.redirectUrl && (
                                        <>
                                            <div>
                                                <h3 className='text-muted-foreground text-sm font-medium'>
                                                    Redirection path:
                                                </h3>
                                                <div className='flex items-center gap-2'>
                                                    <IconExternalLink className='text-muted-foreground h-4 w-4' />
                                                    <a
                                                        href={
                                                            banner.redirectUrl
                                                        }
                                                        target='_blank'
                                                        rel='noopener noreferrer'
                                                        className='text-primary max-w-[250px] truncate hover:underline'
                                                    >
                                                        {banner.redirectUrl}
                                                    </a>
                                                </div>
                                            </div>
                                            <Separator />
                                        </>
                                    )}

                                    {banner.videoId && (
                                        <>
                                            <div>
                                                <h3 className='text-muted-foreground text-sm font-medium'>
                                                    ID Video
                                                </h3>
                                                <div className='flex items-center gap-2'>
                                                    <IconMovie className='text-muted-foreground h-4 w-4' />
                                                    <p className='text-base font-semibold'>
                                                        {banner.videoId}
                                                    </p>
                                                </div>
                                            </div>
                                            <Separator />
                                        </>
                                    )}

                                    <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                                        {banner.startDate || banner.endDate ? (
                                            <>
                                                {banner.startDate && (
                                                    <div>
                                                        <h3 className='text-muted-foreground text-sm font-medium'>
                                                            Start date:
                                                        </h3>
                                                        <div className='flex items-center gap-2'>
                                                            <IconCalendar className='text-muted-foreground h-4 w-4' />
                                                            <p className='text-sm'>
                                                                {formatDate(
                                                                    banner.startDate
                                                                )}
                                                            </p>
                                                        </div>
                                                    </div>
                                                )}

                                                {banner.endDate && (
                                                    <div>
                                                        <h3 className='text-muted-foreground text-sm font-medium'>
                                                            End date:
                                                        </h3>
                                                        <div className='flex items-center gap-2'>
                                                            <IconCalendar className='text-muted-foreground h-4 w-4' />
                                                            <p className='text-sm'>
                                                                {formatDate(
                                                                    banner.endDate
                                                                )}
                                                            </p>
                                                        </div>
                                                    </div>
                                                )}
                                            </>
                                        ) : (
                                            <p className='text-sm font-medium'>
                                                <span className='text-muted-foreground'>
                                                    Duration:
                                                </span>{" "}
                                                Unlimited
                                            </p>
                                        )}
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
