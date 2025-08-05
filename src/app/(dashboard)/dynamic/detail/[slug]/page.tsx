"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";

import { Heading } from "@/components/ui/heading";
import Image from "next/image";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import dynamicService from "@/services/dynamic.service";
import { IDynamic, IDynamicTranslation } from "@/types/dynamic.type";

export default function PageDetailDynamic() {
    const [dynamic, setDynamic] = useState<IDynamic | null>(null);
    const [lang, setLang] = useState<"en" | "my">("en");

    const params = useParams();
    const slug = Number(params.slug);

    const fetchDynamic = useCallback(async () => {
        try {
            if (!slug) return;
            const res = await dynamicService.getDynamicById(slug);
            setDynamic(res);
        } catch (error) {}
    }, [slug]);

    useEffect(() => {
        fetchDynamic();
    }, [fetchDynamic]);

    if (!dynamic) return null;

    const getTranslation = (
        languageCode: string
    ): IDynamicTranslation | undefined => {
        return dynamic.translations.find(
            (t) => t.languageCode === languageCode
        );
    };

    const enTranslation = getTranslation("en");
    const myTranslation = getTranslation("my");

    return (
        <div className='space-y-4 p-4 md:px-6'>
            <Heading
                title='Dynamic Details'
                description='View dynamic information'
            />
            <div className='grid grid-cols-1 gap-4'>
                <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
                    {/* Content Information */}
                    <div className='space-y-4 rounded-lg border p-6'>
                        <h2 className='mb-2 text-lg font-semibold'>
                            Content Information
                        </h2>
                        <Tabs
                            value={lang}
                            onValueChange={(v) => setLang(v as "en" | "my")}
                        >
                            <TabsList className='mb-4'>
                                <TabsTrigger value='en'>English</TabsTrigger>
                                <TabsTrigger value='my'>Myanmar</TabsTrigger>
                            </TabsList>
                            <TabsContent value='en'>
                                <div className='grid grid-cols-1 gap-4 md:grid-cols-1'>
                                    <div className='space-y-2'>
                                        <Label>Name (English)</Label>
                                        <Textarea
                                            value={enTranslation?.name}
                                            placeholder='Enter name in English'
                                            className='min-h-[100px] resize-none'
                                            disabled
                                        />
                                    </div>
                                </div>
                            </TabsContent>
                            <TabsContent value='my'>
                                <div className='grid grid-cols-1 gap-4 md:grid-cols-1'>
                                    <div className='space-y-2'>
                                        <Label>Name (Myanmar)</Label>
                                        <Textarea
                                            value={myTranslation?.name}
                                            placeholder='Enter name in Myanmar'
                                            className='min-h-[100px] resize-none'
                                            disabled
                                        />
                                    </div>
                                </div>
                            </TabsContent>
                        </Tabs>
                    </div>

                    {/* Media Files */}
                    <div className='space-y-4 rounded-lg border p-6'>
                        <h2 className='mb-2 text-lg font-semibold'>
                            Media Files
                        </h2>
                        <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                            <div className='space-y-2'>
                                <Label className='mb-2'>Thumbnail</Label>
                                <div className='relative aspect-video w-full overflow-hidden rounded-xl'>
                                    <Image
                                        src={dynamic.backgroundImage}
                                        alt={enTranslation?.name || ""}
                                        fill
                                        className='object-cover'
                                    />
                                </div>
                            </div>
                        </div>
                        <div className='flex flex-col justify-center gap-2'>
                            <Label>Redirect Link</Label>
                            <Input
                                value={dynamic.redirectLink}
                                placeholder='Enter redirect link'
                                disabled
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
