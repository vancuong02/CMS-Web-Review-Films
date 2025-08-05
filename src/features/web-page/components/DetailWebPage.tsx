"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import pageService, { IPageRes } from "@/services/page.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Heading } from "@/components/ui/heading";
import PageContainer from "@/components/layout/page-container";
import { toast } from "sonner";

export default function DetailWebPage() {
    const params = useParams();
    const idWebPage = params.slug ? Number(params.slug) : null;

    const [webPage, setWebPage] = useState<IPageRes | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!idWebPage) return;
        const fetchDetailWebPage = async () => {
            try {
                setIsLoading(true);
                const res = await pageService.getPageDetail(idWebPage);
                setWebPage(res);
            } catch (error) {
                toast.error("Failed to load web page");
            } finally {
                setIsLoading(false);
            }
        };
        fetchDetailWebPage();
    }, [idWebPage]);

    if (isLoading) {
        return (
            <PageContainer>
                <div className='w-full space-y-6'>
                    <Heading title='' description='' />
                    <Card>
                        <CardHeader>
                            <Skeleton className='h-8 w-[200px]' />
                        </CardHeader>
                        <CardContent className='space-y-4'>
                            <div className='grid grid-cols-2 gap-4'>
                                {Array.from({ length: 8 }).map((_, index) => (
                                    <div key={index}>
                                        <Skeleton className='mb-2 h-4 w-[100px]' />
                                        <Skeleton className='h-6 w-[150px]' />
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <Skeleton className='h-8 w-[200px]' />
                        </CardHeader>
                        <CardContent>
                            <div className='space-y-4'>
                                {Array.from({ length: 3 }).map((_, index) => (
                                    <div
                                        key={index}
                                        className='flex items-center gap-4'
                                    >
                                        <Skeleton className='h-6 w-16' />
                                        <Skeleton className='h-6 w-[200px]' />
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </PageContainer>
        );
    }

    if (!webPage) {
        return (
            <Card>
                <CardContent className='py-10'>
                    <div className='text-muted-foreground text-center'>
                        <p>No web page data found</p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <PageContainer>
            <div className='w-full space-y-6'>
                <Heading
                    title='Web Page Details'
                    description='View and manage web page information and translations'
                />
                <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
                    <Card>
                        <CardHeader>
                            <CardTitle>Basic Information</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className='space-y-4'>
                                <div className='grid grid-cols-2 items-center gap-4'>
                                    <div className='space-y-1.5'>
                                        <p className='text-muted-foreground text-sm font-medium'>
                                            ID
                                        </p>
                                        <p className='font-medium'>
                                            {webPage.id}
                                        </p>
                                    </div>
                                    <div className='space-y-1.5'>
                                        <p className='text-muted-foreground text-sm font-medium'>
                                            Type
                                        </p>
                                        <p className='font-medium'>
                                            {webPage.type}
                                        </p>
                                    </div>
                                    <div className='space-y-1.5'>
                                        <p className='text-muted-foreground text-sm font-medium'>
                                            Order
                                        </p>
                                        <p className='font-medium'>
                                            {webPage.order}
                                        </p>
                                    </div>
                                    <div className='space-y-1.5'>
                                        <p className='text-muted-foreground text-sm font-medium'>
                                            Status
                                        </p>
                                        <Badge
                                            variant={
                                                webPage.isActive
                                                    ? "success"
                                                    : "destructive"
                                            }
                                        >
                                            {webPage.isActive
                                                ? "Active"
                                                : "Inactive"}
                                        </Badge>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Page Settings</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className='space-y-4'>
                                <div className='grid grid-cols-2 items-center gap-4'>
                                    <div className='space-y-1.5'>
                                        <p className='text-muted-foreground text-sm font-medium'>
                                            Slug
                                        </p>
                                        <p className='font-medium'>
                                            {webPage.slug}
                                        </p>
                                    </div>
                                    <div className='space-y-1.5'>
                                        <p className='text-muted-foreground text-sm font-medium'>
                                            Code
                                        </p>
                                        <p className='font-medium'>
                                            {webPage.code}
                                        </p>
                                    </div>
                                    <div className='space-y-1.5'>
                                        <p className='text-muted-foreground text-sm font-medium'>
                                            Display on Menu
                                        </p>
                                        <Badge
                                            variant={
                                                webPage.displayOnMenu
                                                    ? "success"
                                                    : "destructive"
                                            }
                                        >
                                            {webPage.displayOnMenu
                                                ? "Yes"
                                                : "No"}
                                        </Badge>
                                    </div>
                                    <div className='space-y-1.5'>
                                        <p className='text-muted-foreground text-sm font-medium'>
                                            Default Page
                                        </p>
                                        <Badge
                                            variant={
                                                webPage.isDefaultPage
                                                    ? "success"
                                                    : "destructive"
                                            }
                                        >
                                            {webPage.isDefaultPage
                                                ? "Yes"
                                                : "No"}
                                        </Badge>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className='md:col-span-2'>
                        <CardHeader>
                            <CardTitle>Translations</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
                                {webPage.webPageTranslation.map(
                                    (translation) => (
                                        <div
                                            key={translation.id}
                                            className='flex items-center gap-3 rounded-lg border p-3'
                                        >
                                            <Badge
                                                variant='outline'
                                                className='w-12 shrink-0'
                                            >
                                                {translation.langCode}
                                            </Badge>
                                            <p className='truncate font-medium'>
                                                {translation.name}
                                            </p>
                                        </div>
                                    )
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </PageContainer>
    );
}
