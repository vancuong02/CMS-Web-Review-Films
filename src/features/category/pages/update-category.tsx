"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import categoryService from "@/services/category.service";
import pageService, { IPageListRes } from "@/services/page.service";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";

const categorySchema = z.object({
    code: z.string().min(1, "Code is required"),
    slug: z.string().min(1, "Slug is required"),
    webPageId: z.string().min(1, "Please select a web page"),
    order: z.coerce.number().default(0),
    isFeatured: z.coerce.boolean().default(false),
    isActive: z.coerce.boolean().default(true),
    name: z.object({
        en: z.string().min(1, "English name is required"),
        my: z.string().min(1, "Myanmar name is required")
    })
});

type CategoryFormData = z.infer<typeof categorySchema>;
type Lang = "en" | "my";

export default function UpdateCategoryPage() {
    const router = useRouter();
    const params = useParams();
    const categoryId = params.id ? Number(params.id) : null;
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [lang, setLang] = useState<Lang>("en");
    const [isLoadingPages, setIsLoadingPages] = useState(true);
    const [webPages, setWebPages] = useState<IPageListRes[]>([]);
    const [isLoadingCategory, setIsLoadingCategory] = useState(true);
    const {
        control,
        handleSubmit,
        formState: { errors },
        setValue
    } = useForm<CategoryFormData>({
        resolver: zodResolver(categorySchema),
        defaultValues: {
            name: {
                en: "",
                my: ""
            },
            code: "",
            slug: "",
            webPageId: "",
            order: 0,
            isFeatured: false,
            isActive: false
        }
    });

    // Load web pages from API
    useEffect(() => {
        const loadWebPages = async () => {
            try {
                setIsLoadingPages(true);
                const response = await pageService.getAllPage();
                setWebPages(response);
            } catch (error) {
                toast.error("Failed to load web pages");
            } finally {
                setIsLoadingPages(false);
            }
        };
        loadWebPages();
    }, []);

    // Load category data by id
    useEffect(() => {
        const loadCategory = async () => {
            if (!categoryId) return;
            setIsLoadingCategory(true);
            try {
                const response = await categoryService.getCategoryById(
                    Number(categoryId)
                );
                setValue("code", response.code);
                setValue("slug", response.slug);
                setValue("webPageId", response.webPageId.toString());
                setValue("order", response.order);
                setValue("isFeatured", response.isFeatured);
                setValue("isActive", response.isActive);
                const en = response.translations.find(
                    (t: any) => t.langCode === "en"
                );
                const my = response.translations.find(
                    (t: any) => t.langCode === "my"
                );
                setValue("name.en", en?.name || "");
                setValue("name.my", my?.name || "");
            } catch (error) {
                toast.error("Failed to load category data");
            } finally {
                setIsLoadingCategory(false);
            }
        };
        loadCategory();
    }, [categoryId, setValue]);

    const onSubmit = async (data: CategoryFormData) => {
        setIsSubmitting(true);
        try {
            const body = {
                id: Number(categoryId),
                webPageId: Number(data.webPageId),

                category: {
                    name: [
                        {
                            langCode: "en",
                            name: data.name.en
                        },
                        {
                            langCode: "my",
                            name: data.name.my
                        }
                    ],
                    code: data.code,
                    slug: data.slug,
                    isFeatured: !!data.isFeatured,
                    isActive: !!data.isActive,
                    order: Number(data.order) || 0
                }
            };
            await categoryService.updateCategory(body);
            toast.success("Update category successfully");
            router.push("/categories");
        } catch (error: any) {
            toast.error("Failed to update category. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoadingCategory) {
        return (
            <div className='flex h-48 items-center justify-center rounded-lg border p-6'>
                <div>Loading category...</div>
            </div>
        );
    }

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className='max-h-screen space-y-6 overflow-auto rounded-lg p-6 pb-20'
        >
            <h1 className='mb-4 text-2xl font-bold'>Update Category</h1>
            <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                <div className='space-y-2'>
                    <Label>
                        Code
                        <span className='text-lg leading-0 text-red-500'>
                            *
                        </span>
                    </Label>
                    <Controller
                        control={control}
                        name='code'
                        render={({ field }) => (
                            <Input {...field} placeholder='Enter code' />
                        )}
                    />
                    {errors.code && (
                        <p className='text-sm text-red-500'>
                            {errors.code.message}
                        </p>
                    )}
                </div>
                <div className='space-y-2'>
                    <Label>
                        Slug
                        <span className='text-lg leading-0 text-red-500'>
                            *
                        </span>
                    </Label>
                    <Controller
                        control={control}
                        name='slug'
                        render={({ field }) => (
                            <Input {...field} placeholder='Enter slug' />
                        )}
                    />
                    {errors.slug && (
                        <p className='text-sm text-red-500'>
                            {errors.slug.message}
                        </p>
                    )}
                </div>
                <div className='space-y-2'>
                    <Label>
                        Web Page
                        <span className='text-lg leading-0 text-red-500'>
                            *
                        </span>
                    </Label>
                    <Controller
                        control={control}
                        name='webPageId'
                        render={({ field }) => (
                            <Select
                                value={field.value}
                                onValueChange={field.onChange}
                                disabled={isLoadingPages}
                            >
                                <SelectTrigger className='w-full'>
                                    <SelectValue
                                        placeholder={
                                            isLoadingPages
                                                ? "Loading web pages..."
                                                : "Select a web page"
                                        }
                                    />
                                </SelectTrigger>
                                <SelectContent>
                                    {webPages.length > 0 ? (
                                        webPages.map((page) => (
                                            <SelectItem
                                                key={page.id}
                                                value={page.id.toString()}
                                            >
                                                {page.name}
                                            </SelectItem>
                                        ))
                                    ) : (
                                        <div className='text-muted-foreground px-2 py-1.5 text-sm'>
                                            No web pages available
                                        </div>
                                    )}
                                </SelectContent>
                            </Select>
                        )}
                    />
                    {errors.webPageId && (
                        <p className='text-sm text-red-500'>
                            {errors.webPageId.message}
                        </p>
                    )}
                </div>
                <div className='space-y-2'>
                    <Label>Order</Label>
                    <Controller
                        control={control}
                        name='order'
                        render={({ field }) => (
                            <Input {...field} placeholder='Enter order' />
                        )}
                    />
                </div>
                <div className='space-y-2'>
                    <Label>Featured</Label>
                    <Controller
                        control={control}
                        name='isFeatured'
                        render={({ field }) => (
                            <Select
                                value={field.value === true ? "true" : "false"}
                                onValueChange={(val) =>
                                    field.onChange(val === "true")
                                }
                            >
                                <SelectTrigger className='w-full'>
                                    <SelectValue placeholder='Select featured status' />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value='true'>Active</SelectItem>
                                    <SelectItem value='false'>
                                        Inactive
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        )}
                    />
                </div>
                <div className='space-y-2'>
                    <Label>Status</Label>
                    <Controller
                        control={control}
                        name='isActive'
                        render={({ field }) => (
                            <Select
                                value={field.value === true ? "true" : "false"}
                                onValueChange={(val) =>
                                    field.onChange(val === "true")
                                }
                            >
                                <SelectTrigger className='w-full'>
                                    <SelectValue placeholder='Select status' />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value='true'>Active</SelectItem>
                                    <SelectItem value='false'>
                                        Inactive
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        )}
                    />
                </div>
            </div>
            {/* Content Information */}
            <div className='space-y-4 rounded-lg border p-6'>
                <h2 className='mb-2 text-lg font-semibold'>
                    Content Information
                </h2>
                <Tabs value={lang} onValueChange={(v) => setLang(v as Lang)}>
                    <TabsList className='mb-4'>
                        <TabsTrigger value='en'>English</TabsTrigger>
                        <TabsTrigger value='my'>Myanmar</TabsTrigger>
                    </TabsList>
                    <TabsContent value='en'>
                        <div className='grid grid-cols-1 gap-4 md:grid-cols-1'>
                            <div className='space-y-2'>
                                <Label>
                                    Name (English)
                                    <span className='text-lg leading-0 text-red-500'>
                                        *
                                    </span>
                                </Label>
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
                                <Label>
                                    Name (Myanmar)
                                    <span className='text-lg leading-0 text-red-500'>
                                        *
                                    </span>
                                </Label>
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
