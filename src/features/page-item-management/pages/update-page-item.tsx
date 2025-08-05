"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useState, useEffect } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { Textarea } from "@/components/ui/textarea";
import { Heading } from "@/components/ui/heading";
import { toast } from "sonner";
import pageItemService from "@/services/page-item.service";
import {
    ITEM_TYPE_OPTIONS,
    STYLE_OPTIONS
} from "../components/page-item-tables/options";
import { BadgePlus, X } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import Image from "next/image";
import pageService, { IPageListRes } from "@/services/page.service";
import { Lang } from "@/types";
import { WebPageItemForm, webPageItemSchema } from "../schema";
import categoryService from "@/services/category.service";
import { TreeNode, TreeSelect } from "@/components/ui/tree-select";

export default function UpdatePageItem() {
    const searchParams = useSearchParams();
    const webPageId = searchParams.get("webPageId");

    const {
        control,
        handleSubmit,
        formState: { errors },
        reset,
        watch
    } = useForm<WebPageItemForm>({
        resolver: zodResolver(webPageItemSchema),
        defaultValues: {
            name: {
                en: "",
                my: ""
            },
            itemType: "",
            slug: "",
            styleId: "",
            isActive: "0",
            limitNumber: 0,
            category: "",
            webPageId: parseInt(webPageId || "0")
        }
    });

    const [lang, setLang] = useState<Lang>("en");
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const [webPageOptions, setWebPageOptions] = useState<IPageListRes[]>([]);
    const [categories, setCategories] = useState<TreeNode[]>([]);

    useEffect(() => {
        const fetchCategories = async () => {
            const params = {
                pageSize: 100,
                pageIndex: 0
            };
            const categories = await categoryService.getCategoryTree(params);

            const newData = categories.data.map((item) => ({
                id: String(item.code),
                code: item.code,
                label:
                    item.translations.find((item) => item.langCode === "en")
                        ?.name || "",
                children: item.list
                    ? item.list.map((child) => ({
                          id: String(child.code),
                          code: child.code,
                          label:
                              child.translations.find(
                                  (item) => item.langCode === "en"
                              )?.name || ""
                      }))
                    : []
            }));
            setCategories(newData);
        };
        fetchCategories();
    }, []);

    useEffect(() => {
        const fetchWebPages = async () => {
            try {
                const data = await pageService.getAllPage();

                setWebPageOptions(data);
            } catch (error) {}
        };
        fetchWebPages();
    }, []);

    useEffect(() => {
        const loadPageItem = async () => {
            try {
                setIsLoading(true);
                const response = await pageItemService.getPageItem(
                    parseInt(id)
                );
                const item = response;

                const enTranslation = item.webPagesItemTranslation?.find(
                    (t: any) => t.langCode === "en"
                );
                const myTranslation = item.webPagesItemTranslation?.find(
                    (t: any) => t.langCode === "my"
                );

                const formData = {
                    id: item.id,
                    name: {
                        en: enTranslation?.name || item.name || "",
                        my: myTranslation?.name || ""
                    },
                    webPageId: parseInt(webPageId || "0"),
                    itemType: item.webPageItem?.itemType || item.itemType || "",
                    slug: item.webPageItem?.slug || "",
                    styleId: item.webPageItem?.styleId || item.styleId || "",
                    category: String(item.webPageItem?.code) || "",
                    order: item.webPageItem?.order || item.order || 1,
                    isActive:
                        item.webPageItem?.isActive || item.isActive
                            ? "1"
                            : ("0" as "0" | "1"),
                    limitNumber:
                        item.webPageItem?.limitNumber || item.limitNumber || 0
                };

                reset(formData);
            } catch (error) {
                toast.error("Failed to load page item");
                router.push("/page-item-management");
            } finally {
                setIsLoading(false);
            }
        };

        if (id) {
            loadPageItem();
        }
    }, [id, reset, router, webPageId]);

    const onSubmit = async (data: WebPageItemForm) => {
        setIsSubmitting(true);

        try {
            const body = {
                id: parseInt(id),
                webPageId: parseInt(webPageId || "0"),
                itemType: data.itemType,
                ...(data.itemType === "category"
                    ? { refCategoryCode: data.category }
                    : {}),
                slug: data.slug,
                styleId: data.styleId,
                isActive: parseInt(data.isActive),
                limitNumber: data.limitNumber,
                translations: [
                    {
                        langCode: "en",
                        name: data.name.en
                    },
                    {
                        langCode: "my",
                        name: data.name.my
                    }
                ]
            };

            await pageItemService.updatePageItem(body);
            toast.success("Update page item successfully");
            router.push(`/page-item-management?webPageId=${webPageId}`);
        } catch (error) {
            toast.error("Failed to update page item. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return (
            <div className='flex h-screen items-center justify-center'>
                <div className='text-lg'>Loading...</div>
            </div>
        );
    }

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className='max-h-screen space-y-6 overflow-auto rounded-lg p-6 pb-20'
        >
            <div className='space-y-2'>
                <Heading
                    title='Page Item'
                    description='Update page item information'
                />
                <Separator />
            </div>

            <div className='space-y-6'>
                {/* Content Information */}
                <div className='space-y-4 rounded-lg border p-4'>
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
                                    <Label>
                                        Page Item Name (English)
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
                                                placeholder='Enter page item name in English'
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
                                        Page Item Name (Myanmar){" "}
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
                                                placeholder='Enter page item name in Myanmar'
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

                {/* Detail Information */}
                <div className='rounded-lg border border-gray-200 p-4'>
                    <h2 className='mb-4 text-xl font-semibold text-gray-700'>
                        Detail Information
                    </h2>

                    <div className='grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6'>
                        <div className='space-y-2'>
                            <Label className='text-sm font-semibold text-gray-600'>
                                Item Type
                                <span className='text-lg leading-0 text-red-500'>
                                    *
                                </span>
                            </Label>
                            <Controller
                                control={control}
                                name='itemType'
                                render={({ field }) => (
                                    <Select
                                        value={field.value}
                                        onValueChange={field.onChange}
                                    >
                                        <SelectTrigger className='w-full'>
                                            <SelectValue placeholder='Select item type' />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {ITEM_TYPE_OPTIONS.map((type) => (
                                                <SelectItem
                                                    key={type.value}
                                                    value={type.value}
                                                >
                                                    {type.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                            {errors.itemType && (
                                <p className='text-sm text-red-500'>
                                    {errors.itemType.message}
                                </p>
                            )}
                        </div>
                        <div className='space-y-2'>
                            <Label className='text-sm font-semibold text-gray-600'>
                                Slug
                                {/* <span className='text-lg leading-0 text-red-500'>
                                    *
                                </span> */}
                            </Label>
                            <Controller
                                control={control}
                                name='slug'
                                render={({ field }) => (
                                    <Select
                                        value={field.value}
                                        onValueChange={field.onChange}
                                    >
                                        <SelectTrigger className='w-full'>
                                            <SelectValue placeholder='Select slug' />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {webPageOptions.map((type) => (
                                                <SelectItem
                                                    key={type.id}
                                                    value={type.slug}
                                                >
                                                    {type.slug}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                            {/* {errors.slug && (
                                <p className='text-sm text-red-500'>
                                    {errors.slug.message}
                                </p>
                            )} */}
                        </div>
                        <div className='space-y-2'>
                            <Label className='text-sm font-semibold text-gray-600'>
                                Status
                            </Label>
                            <Controller
                                control={control}
                                name='isActive'
                                render={({ field }) => (
                                    <Select
                                        value={field.value}
                                        onValueChange={field.onChange}
                                    >
                                        <SelectTrigger className='w-full'>
                                            <SelectValue placeholder='Select status' />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value='1'>
                                                Active
                                            </SelectItem>
                                            <SelectItem value='0'>
                                                Inactive
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                            {errors.isActive && (
                                <p className='text-sm text-red-500'>
                                    {errors.isActive.message}
                                </p>
                            )}
                        </div>
                        <div className='space-y-2'>
                            <Label className='text-sm font-semibold text-gray-600'>
                                Limit Number
                            </Label>
                            <Controller
                                control={control}
                                name='limitNumber'
                                render={({ field }) => (
                                    <Input
                                        type='number'
                                        min='0'
                                        max='100'
                                        placeholder='Enter limit number'
                                        className='w-full'
                                        value={field.value || ""}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            if (value === "") {
                                                field.onChange("");
                                            } else {
                                                const numValue =
                                                    parseInt(value);
                                                if (
                                                    !isNaN(numValue) &&
                                                    numValue >= 0 &&
                                                    numValue <= 100
                                                ) {
                                                    field.onChange(numValue);
                                                }
                                            }
                                        }}
                                        onBlur={() => {
                                            if (
                                                !field.value ||
                                                field.value < 0
                                            ) {
                                                field.onChange(0);
                                            }
                                        }}
                                    />
                                )}
                            />
                            {errors.limitNumber && (
                                <p className='text-sm text-red-500'>
                                    {errors.limitNumber.message}
                                </p>
                            )}
                        </div>{" "}
                        {/* Category */}
                        {watch("itemType") === "category" && (
                            <div className='space-y-2'>
                                <Label className='text-sm font-medium text-gray-600'>
                                    Category
                                    <span className='text-lg leading-0 text-red-500'>
                                        *
                                    </span>
                                </Label>
                                <Controller
                                    control={control}
                                    name='category'
                                    render={({ field }) => (
                                        <TreeSelect
                                            data={categories}
                                            value={field.value}
                                            onValueChange={field.onChange}
                                            placeholder='Select category'
                                        />
                                    )}
                                />
                                {errors.category && (
                                    <p className='text-sm text-red-500'>
                                        {errors.category.message}
                                    </p>
                                )}
                            </div>
                        )}
                    </div>

                    {/* STYLE */}
                    <div className='mt-4 space-y-2'>
                        <Label className='font-medium'>
                            Style
                            <span className='text-lg leading-0 text-red-500'>
                                *
                            </span>
                        </Label>
                        <Controller
                            control={control}
                            name='styleId'
                            render={({ field }) => (
                                <div className='grid grid-cols-1 gap-2 md:grid-cols-4 md:gap-4'>
                                    {STYLE_OPTIONS.map((style) => (
                                        <div
                                            key={style.value}
                                            className={`relative cursor-pointer overflow-hidden rounded-lg border-2 transition-all ${field.value === style.value ? "border-primary ring-primary/20 ring-2" : ""}`}
                                            onClick={() =>
                                                field.onChange(style.value)
                                            }
                                        >
                                            <Image
                                                width={1500}
                                                height={800}
                                                src={style.image}
                                                alt={style.label}
                                                className='h-24 w-full'
                                            />
                                            <div
                                                className={`absolute right-0 bottom-0 left-0 p-2 text-sm font-medium ${field.value === style.value ? "bg-primary text-primary-foreground" : "bg-background/80 text-foreground"}`}
                                            >
                                                {style.label}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        />
                        {errors.styleId && (
                            <p className='text-sm text-red-500'>
                                {errors.styleId.message}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Submit Button */}
            <div className='flex justify-end gap-4'>
                <Button
                    type='button'
                    variant='outline'
                    className='w-fit px-8 py-5'
                    onClick={() => router.back()}
                    disabled={isSubmitting}
                >
                    <X className='mr-1 h-4 w-4' /> Cancel
                </Button>
                <Button
                    className='w-fit px-8 py-5'
                    type='submit'
                    disabled={isSubmitting}
                >
                    <BadgePlus className='mr-1 h-4 w-4' />{" "}
                    {isSubmitting ? "Updating..." : "Update"}
                </Button>
            </div>
        </form>
    );
}
