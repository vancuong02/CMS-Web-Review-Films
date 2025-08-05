"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IComment } from "@/types/comments.type";
import { format } from "date-fns";
import {
    MessageCircle,
    User,
    Calendar,
    Video,
    Hash,
    Eye,
    EyeOff
} from "lucide-react";
import Image from "next/image";

interface CommentDetailModalProps {
    comment: IComment | null;
    isOpen: boolean;
    onClose: () => void;
}

export const CommentDetailModal: React.FC<CommentDetailModalProps> = ({
    comment,
    isOpen,
    onClose
}) => {
    if (!comment) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className='sm:max-w-[1000px]'>
                <DialogHeader>
                    <DialogTitle className='flex items-center gap-2'>
                        <MessageCircle className='h-5 w-5' />
                        Comment Details
                    </DialogTitle>
                </DialogHeader>

                <div className='space-y-4'>
                    {/* Comment Content */}
                    <Card>
                        <CardHeader>
                            <CardTitle className='text-lg'>
                                Comment Content
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className='leading-relaxed'>{comment.content}</p>
                        </CardContent>
                    </Card>

                    {/* Comment Info */}
                    <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                        {/* User Info */}
                        <Card>
                            <CardHeader>
                                <CardTitle className='flex items-center gap-2 text-base'>
                                    <User className='h-4 w-4' />
                                    Commenter
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className='flex items-center gap-3'>
                                    {comment.createdByAccount?.avatar ? (
                                        <Image
                                            src={
                                                comment.createdByAccount.avatar
                                            }
                                            alt={
                                                comment.createdByAccount
                                                    .username
                                            }
                                            width={40}
                                            height={40}
                                            className='rounded-full object-cover'
                                        />
                                    ) : (
                                        <div className='flex h-10 w-10 items-center justify-center'>
                                            <User className='h-5 w-5 text-gray-500' />
                                        </div>
                                    )}
                                    <div>
                                        <p className='font-medium'>
                                            {comment.createdByAccount
                                                ?.username || "N/A"}
                                        </p>
                                        <p className='text-sm text-gray-500'>
                                            {comment.createdByAccount
                                                ?.phoneNumber || "No phone"}
                                        </p>
                                        <Badge
                                            variant={
                                                comment.createdByAccount
                                                    ?.status === "ACTIVE"
                                                    ? "success"
                                                    : "destructive"
                                            }
                                        >
                                            {comment.createdByAccount?.status ||
                                                "N/A"}
                                        </Badge>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Video Info */}
                        <Card>
                            <CardHeader>
                                <CardTitle className='flex items-center gap-2 text-base'>
                                    <Video className='h-4 w-4' />
                                    Video Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className='space-y-2'>
                                    <div className='flex items-center gap-2'>
                                        <Hash className='h-4 w-4 text-gray-500' />
                                        <span className='text-sm font-medium'>
                                            Video:
                                        </span>
                                        <span className='text-sm'>
                                            {comment.video.title}
                                        </span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Time Info */}
                    <Card>
                        <CardHeader>
                            <CardTitle className='flex items-center gap-2 text-base'>
                                <Calendar className='h-4 w-4' />
                                Time Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                                <div>
                                    <p className='mb-1 text-sm font-medium text-gray-500'>
                                        Created Time
                                    </p>
                                    <p className='text-sm'>
                                        {format(
                                            new Date(comment.createdTime),
                                            "dd/MM/yyyy HH:mm:ss"
                                        )}
                                    </p>
                                </div>
                                <div>
                                    <p className='mb-1 text-sm font-medium text-gray-500'>
                                        Status
                                    </p>
                                    <Badge
                                        variant={
                                            comment.isBlocked
                                                ? "destructive"
                                                : "success"
                                        }
                                        className='flex w-fit items-center gap-1'
                                    >
                                        {comment.isBlocked ? (
                                            <>
                                                <EyeOff className='h-3 w-3' />
                                                Hidden
                                            </>
                                        ) : (
                                            <>
                                                <Eye className='h-3 w-3' />
                                                Visible
                                            </>
                                        )}
                                    </Badge>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Replies Info */}
                    {comment.replies && comment.replies.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className='text-base'>
                                    Replies ({comment.replies.length})
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className='space-y-3'>
                                    {comment.replies.map((reply) => (
                                        <div
                                            key={reply.id}
                                            className='border-l-2 border-gray-200 pl-4'
                                        >
                                            <div className='flex items-start gap-3'>
                                                <div className='flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gray-100'>
                                                    <User className='h-4 w-4 text-gray-500' />
                                                </div>
                                                <div className='flex-1'>
                                                    <div className='mb-1 flex items-center gap-2'>
                                                        <span className='text-sm font-medium'>
                                                            {reply
                                                                .createdByAccount
                                                                ?.username ||
                                                                "N/A"}
                                                        </span>
                                                        <span className='text-xs text-gray-500'>
                                                            {format(
                                                                new Date(
                                                                    reply.createdTime
                                                                ),
                                                                "dd/MM/yyyy HH:mm"
                                                            )}
                                                        </span>
                                                    </div>
                                                    <p className='text-sm text-gray-700'>
                                                        {reply.content}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};
