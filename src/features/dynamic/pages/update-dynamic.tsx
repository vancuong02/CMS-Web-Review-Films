"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useRouter, useParams } from "next/navigation";
import { useState, useEffect } from "react";
import { Textarea } from "@/components/ui/textarea";
import dynamicService from "@/services/dynamic.service";
import { IDynamicReq, IDynamicTranslation } from "@/types/dynamic.type";
import { ImageUpload } from "@/components/upload/image-upload";

const categorySchema = z.object({
    name: z.object({
        en: z.string().min(1, "English name is required"),
        my: z.string().min(1, "Myanmar name is required")
    }),
    background_image: z
        .string()
        .url("Must be a valid URL")
        .optional()
        .or(z.literal("")),
    redirect_link: z
        .string()
        .url("Must be a valid URL")
        .optional()
        .or(z.literal(""))
});

type CategoryFormData = z.infer<typeof categorySchema>;
type Lang = "en" | "my";

export default function UpdateDynamicPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [lang, setLang] = useState<Lang>("en");

    const {
        control,
        handleSubmit,
        formState: { errors },
        setValue,
        watch,
        reset,
        trigger
    } = useForm<CategoryFormData>({
        resolver: zodResolver(categorySchema),
        defaultValues: {
            name: {
                en: "",
                my: ""
            },
            background_image: "",
            redirect_link: ""
        }
    });

    useEffect(() => {
        const fetchCategory = async () => {
            try {
                setIsLoading(true);
                const response = await dynamicService.getDynamicById(
                    Number(id)
                );
                const category = response;

                reset({
                    name: {
                        en:
                            category.translations.find(
                                (t: IDynamicTranslation) =>
                                    t.languageCode === "en"
                            )?.name || "",
                        my:
                            category.translations.find(
                                (t: IDynamicTranslation) =>
                                    t.languageCode === "my"
                            )?.name || ""
                    },
                    background_image: category.backgroundImage || "",
                    redirect_link: category.redirectLink || ""
                });
            } catch (error: any) {
                toast.error("Failed to load category");
                router.push("/categories");
            } finally {
                setIsLoading(false);
            }
        };

        if (id) {
            fetchCategory();
        }
    }, [id, reset, router]);

    const onSubmit = async (data: CategoryFormData) => {
        try {
            setIsSubmitting(true);

            const body: IDynamicReq = {
                backgroundImage: data.background_image || "",
                redirectLink: data.redirect_link || "",
                translations: [
                    {
                        languageCode: "en",
                        name: data.name.en
                    },
                    {
                        languageCode: "my",
                        name: data.name.my
                    }
                ]
            };

            await dynamicService.updateDynamic(Number(id), body);
            toast.success("Category updated successfully");
            router.push("/categories?tab=dynamic");
        } catch (error: any) {
            toast.error(
                error?.response?.data?.message || "Failed to update category"
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return (
            <div className='flex h-48 items-center justify-center rounded-lg bg-white p-6'>
                <div>Loading...</div>
            </div>
        );
    }

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className='max-h-screen space-y-6 overflow-auto rounded-lg p-6 pb-20'
        >
            <h1 className='mb-4 text-2xl font-bold'>Update Dynamic</h1>

            <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
                {/* Content Information */}
                <div className='space-y-4 rounded-lg border p-6'>
                    <h2 className='mb-2 text-lg font-semibold'>
                        Content Information
                    </h2>
                    <Tabs
                        value={lang}
                        onValueChange={(v) => setLang(v as Lang)}
                    >
                        <TabsList className='mb-4'>
                            <TabsTrigger value='en'>English</TabsTrigger>
                            <TabsTrigger value='my'>Myanmar</TabsTrigger>
                        </TabsList>
                        <TabsContent value='en'>
                            <div className='grid grid-cols-1 gap-4 md:grid-cols-1'>
                                <div className='space-y-2'>
                                    <Label>Name (English) *</Label>
                                    <Controller
                                        control={control}
                                        name='name.en'
                                        render={({ field }) => (
                                            <Textarea
                                                {...field}
                                                placeholder='Enter name in English'
                                                className='min-h-[100px] resize-none'
                                            />
                                        )}
                                    />
                                    {errors.name?.en && (
                                        <p className='text-sm text-red-500'>
                                            {errors.name.en.message}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </TabsContent>
                        <TabsContent value='my'>
                            <div className='grid grid-cols-1 gap-4 md:grid-cols-1'>
                                <div className='space-y-2'>
                                    <Label>Name (Myanmar) *</Label>
                                    <Controller
                                        control={control}
                                        name='name.my'
                                        render={({ field }) => (
                                            <Textarea
                                                {...field}
                                                placeholder='Enter name in Myanmar'
                                                className='min-h-[100px] resize-none'
                                            />
                                        )}
                                    />
                                    {errors.name?.my && (
                                        <p className='text-sm text-red-500'>
                                            {errors.name.my.message}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </TabsContent>
                    </Tabs>
                </div>

                {/* Media Files */}
                <div className='space-y-4 rounded-lg border p-6'>
                    <h2 className='mb-2 text-lg font-semibold'>Media Files</h2>
                    <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                        <div className='space-y-2'>
                            <Label className='mb-2'>Thumbnail</Label>
                            <ImageUpload
                                trigger={trigger}
                                fieldName='background_image'
                                value={watch("background_image")}
                                setValue={setValue}
                                className='h-[180px] w-[320px]'
                                description='Background Image (16:9 ratio)'
                            />
                            {errors.background_image && (
                                <span className='text-sm text-red-500'>
                                    {errors.background_image?.message}
                                </span>
                            )}
                        </div>
                    </div>
                    <div className='flex flex-col justify-center gap-2'>
                        <Label>Redirect Link</Label>
                        <Controller
                            control={control}
                            name='redirect_link'
                            render={({ field }) => (
                                <Input
                                    {...field}
                                    placeholder='Enter redirect link'
                                />
                            )}
                        />
                        {errors.redirect_link && (
                            <p className='text-sm text-red-500'>
                                {errors.redirect_link.message}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Fixed Footer with Submit Button */}
            <div className='flex justify-end gap-4'>
                <Button
                    type='button'
                    className='w-fit px-8 py-5'
                    variant='outline'
                    onClick={() => router.push("/categories")}
                >
                    Cancel
                </Button>
                <Button
                    className='w-fit px-8 py-5'
                    type='submit'
                    disabled={isSubmitting}
                >
                    {isSubmitting ? "Updating..." : "Update"}
                </Button>
            </div>
        </form>
    );
}
