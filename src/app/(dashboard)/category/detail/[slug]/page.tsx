"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Heading } from "@/components/ui/heading";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { ICategoryDetail, ICategoryTranslation } from "@/types/category.type";
import categoryService from "@/services/category.service";

export default function PageDetailCategory() {
    const [category, setCategory] = useState<ICategoryDetail | null>(null);
    const [lang, setLang] = useState<"en" | "my">("en");

    const params = useParams();
    const id = Number(params.slug);

    const fetchCategory = useCallback(async () => {
        try {
            if (!id) return;
            const res: any = await categoryService.getCategoryById(id);
            setCategory(res);
        } catch (error) {}
    }, [id]);

    useEffect(() => {
        fetchCategory();
    }, [fetchCategory]);

    if (!category) return null;

    const getTranslation = (languageCode: string) => {
        return category.translations?.find(
            (t: ICategoryTranslation) => t.langCode === languageCode
        );
    };

    const enTranslation = getTranslation("en");
    const myTranslation = getTranslation("my");

    return (
        <div className='space-y-4 p-4 md:px-6'>
            <Heading
                title='Category Details'
                description='View category information'
            />

            <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                <div className='space-y-2'>
                    <Label>Code</Label>
                    <Input value={category.code} disabled />
                </div>

                <div className='space-y-2'>
                    <Label>Slug</Label>
                    <Input value={category.slug} disabled />
                </div>
                <div className='space-y-2'>
                    <Label>Web Page</Label>
                    <Input value={category.webPageId} disabled />
                </div>
                <div className='space-y-2'>
                    <Label>Order</Label>
                    <Input value={category.order} disabled />
                </div>
                <div className='space-y-2'>
                    <Label>Featured</Label>
                    <Input
                        value={category.isFeatured ? "Active" : "Inactive"}
                        disabled
                    />
                </div>
                <div className='space-y-2'>
                    <Label>Status</Label>
                    <Input
                        value={category.isActive ? "Active" : "Inactive"}
                        disabled
                    />
                </div>
            </div>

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
                                    disabled
                                />
                            </div>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
