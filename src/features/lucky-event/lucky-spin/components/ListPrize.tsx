"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCallback, useEffect, useState } from "react";
import { TLuckySpinPrize } from "@/types/lucky-spin.type";
import luckySpinService from "@/services/lucky-spin.service";
import { useParams } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Award, Pencil, X } from "lucide-react";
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

import { toast } from "sonner";
import ConfigPrizeDialog from "./ConfigPrizeDialog";

function SkeletonPrize() {
    return (
        <Card className='overflow-auto rounded-lg border'>
            <CardHeader className='flex items-center justify-between'>
                <div className='h-7 w-32 animate-pulse rounded-md bg-neutral-200 dark:bg-neutral-700' />
                <div className='h-9 w-24 animate-pulse rounded-md bg-neutral-200 dark:bg-neutral-700' />
            </CardHeader>

            <CardContent className='space-y-3'>
                {[1, 2, 3, 4].map((index) => (
                    <div
                        key={index}
                        className='flex items-center justify-between gap-6 rounded-lg border p-2'
                    >
                        <div className='flex items-center gap-4'>
                            <div className='h-6 w-6 animate-pulse rounded-full bg-neutral-200 dark:bg-neutral-700' />
                            <div className='flex items-center gap-3'>
                                <div className='h-16 w-16 animate-pulse rounded-lg bg-neutral-200 dark:bg-neutral-700' />
                                <div className='space-y-2'>
                                    <div className='flex items-center gap-1'>
                                        <div className='h-4 w-12 animate-pulse rounded bg-neutral-200 dark:bg-neutral-700' />
                                        <div className='h-4 w-24 animate-pulse rounded bg-neutral-200 dark:bg-neutral-700' />
                                    </div>
                                    <div className='flex items-center gap-1'>
                                        <div className='h-4 w-12 animate-pulse rounded bg-neutral-200 dark:bg-neutral-700' />
                                        <div className='h-4 w-16 animate-pulse rounded bg-neutral-200 dark:bg-neutral-700' />
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className='flex flex-col space-y-2'>
                            <div className='h-8 w-8 animate-pulse rounded bg-neutral-200 dark:bg-neutral-700' />
                            <div className='h-8 w-8 animate-pulse rounded bg-neutral-200 dark:bg-neutral-700' />
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}

export default function ListPrize() {
    const { slug } = useParams();
    const [isLoading, setIsLoading] = useState(true);
    const [isDeleting, setIsDeleting] = useState(false);
    const [prizes, setPrizes] = useState<TLuckySpinPrize[]>([]);
    const [isOpenDialog, setIsOpenDialog] = useState(false);
    const [editorPrize, setEditorPrize] = useState<TLuckySpinPrize | null>(
        null
    );

    const fetchPrizes = useCallback(async () => {
        if (!slug) return;
        setIsLoading(true);
        try {
            const res = await luckySpinService.getPrize(Number(slug));
            setPrizes(res);
        } catch (error) {
        } finally {
            setIsLoading(false);
        }
    }, [slug]);

    useEffect(() => {
        fetchPrizes();
    }, [fetchPrizes]);

    const handleRemovePrize = async (id: number) => {
        setIsDeleting(true);
        try {
            await luckySpinService.deletePrize(id);
            fetchPrizes();
            toast.success("Delete prize successfully");
        } catch (error) {
            toast.error((error as any).message || "Delete prize failed");
        } finally {
            setIsDeleting(false);
        }
    };

    const onCloseDialog = () => {
        setEditorPrize(null);
        setIsOpenDialog(false);
    };

    if (isLoading) return <SkeletonPrize />;

    return (
        <>
            <Card className='overflow-auto rounded-lg border'>
                <CardHeader className='flex items-center justify-between'>
                    <CardTitle className='text-lg'>
                        Prize List ({prizes.length})
                    </CardTitle>

                    <Button
                        className='w-fit'
                        onClick={() => setIsOpenDialog(true)}
                    >
                        <Award className='h-3 w-3' />
                        Add Prize
                    </Button>
                </CardHeader>
                <CardContent className='space-y-3'>
                    {prizes.map((prize, index) => (
                        <div
                            key={index}
                            className='flex items-center justify-between gap-6 rounded-lg border p-2 pl-3'
                        >
                            <div
                                key={index}
                                className='flex items-center gap-2'
                            >
                                <span className='h-5 w-5 rounded-full bg-neutral-200 text-center text-[13px] leading-5 font-medium text-neutral-900 dark:bg-neutral-700 dark:text-neutral-100'>
                                    {index + 1}
                                </span>
                                <div className='flex items-center gap-3'>
                                    <Image
                                        width={1000}
                                        height={1000}
                                        src={
                                            prize.icon ||
                                            "/images/empty-image.jpg"
                                        }
                                        alt='Prize icon'
                                        className='h-14 w-14 rounded-lg'
                                    />
                                    <div>
                                        <div className='flex gap-1'>
                                            <span className='line-clamp-1 font-semibold'>
                                                Name:{" "}
                                            </span>
                                            <span className='line-clamp-1'>
                                                {
                                                    prize.labels.find(
                                                        (item) =>
                                                            item.languageCode ===
                                                            "en"
                                                    )?.name
                                                }
                                            </span>
                                        </div>

                                        <div className='space-y-2'>
                                            <div>
                                                <span className='font-semibold'>
                                                    Type:{" "}
                                                </span>
                                                {prize.type}
                                            </div>
                                        </div>
                                        <div className='flex gap-1'>
                                            <span className='line-clamp-1 font-semibold'>
                                                Random Weight:{" "}
                                            </span>
                                            <span className='line-clamp-1'>
                                                {prize.randomWeight}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className='flex flex-col space-y-2'>
                                <Button
                                    type='button'
                                    variant='ghost'
                                    size='sm'
                                    onClick={() => {
                                        setIsOpenDialog(true);
                                        setEditorPrize(prize);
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
                                                this prize?
                                            </AlertDialogTitle>
                                            <AlertDialogDescription>
                                                This action cannot be undone.
                                                This will permanently delete the
                                                prize and remove it from our
                                                servers.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>
                                                Cancel
                                            </AlertDialogCancel>
                                            <AlertDialogAction
                                                onClick={() =>
                                                    handleRemovePrize(prize.id)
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
                </CardContent>
            </Card>

            <ConfigPrizeDialog
                data={editorPrize}
                open={isOpenDialog}
                onClose={onCloseDialog}
                fetchPrizes={fetchPrizes}
            />
        </>
    );
}
