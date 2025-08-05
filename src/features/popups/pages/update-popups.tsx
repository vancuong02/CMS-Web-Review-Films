"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useRouter, useParams } from "next/navigation";
import { useState, useEffect } from "react";
import { Textarea } from "@/components/ui/textarea";
import popupService from "@/services/popup.service";
import { IPopupReq } from "@/types/popup.type";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import {
    Popover,
    PopoverContent,
    PopoverTrigger
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { CalendarIcon } from "@radix-ui/react-icons";
import pageService, { IPageListRes } from "@/services/page.service";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { MultiSelect } from "@/components/ui/multi-select";
import { ImageUpload } from "@/components/upload/image-upload";

const popupSchema = z.object({
    startDate: z.date({
        required_error: "Start date is required"
    }),
    endDate: z.date({
        required_error: "End date is required"
    }),
    translations: z.array(
        z.object({
            id: z.number(),
            languageCode: z.string(),
            content: z.string().min(1, "Content is required"),
            backgroundImage: z.string().optional()
        })
    ),
    redirectLink: z.string().optional(),
    webPageIds: z
        .array(z.number())
        .min(1, "Please select at least one web page"),
    isActive: z.boolean().default(true)
});

type PopupFormData = z.infer<typeof popupSchema>;
type Lang = "en" | "my";

export default function UpdatePopupPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [lang, setLang] = useState<Lang>("en");
    const [isLoadingPages, setIsLoadingPages] = useState(true);
    const [webPages, setWebPages] = useState<IPageListRes[]>([]);

    const {
        control,
        handleSubmit,
        formState: { errors },
        setValue,
        watch,
        reset,
        trigger
    } = useForm<PopupFormData>({
        resolver: zodResolver(popupSchema),
        defaultValues: {
            startDate: undefined,
            endDate: undefined,
            redirectLink: "",
            webPageIds: [],
            isActive: true,
            translations: [
                {
                    id: 0,
                    languageCode: "en",
                    content: "",
                    backgroundImage: ""
                },
                {
                    id: 0,
                    languageCode: "my",
                    content: "",
                    backgroundImage: ""
                }
            ]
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

    useEffect(() => {
        const fetchPopup = async () => {
            try {
                setIsLoading(true);
                const response = await popupService.getPopupById(Number(id));
                const popup = response;

                reset({
                    startDate: popup.startDate
                        ? new Date(popup.startDate)
                        : undefined,
                    endDate: popup.endDate
                        ? new Date(popup.endDate)
                        : undefined,
                    redirectLink: popup.redirectLink || "",
                    webPageIds: Array.isArray(popup.webPageId)
                        ? popup.webPageId.map((page) => Number(page.id))
                        : [Number(popup.webPageId.id)],
                    isActive: Boolean(popup.isActive),
                    translations: popup.translations
                });
            } catch (error: any) {
                toast.error("Failed to load popup");
                router.push("/system/popups");
            } finally {
                setIsLoading(false);
            }
        };

        if (id) {
            fetchPopup();
        }
    }, [id, reset, router]);

    const onSubmit = async (data: PopupFormData) => {
        try {
            setIsSubmitting(true);

            const body: IPopupReq = {
                id: Number(id),
                startDate: format(data.startDate, "yyyy-MM-dd"),
                endDate: format(data.endDate, "yyyy-MM-dd"),
                redirectLink: data.redirectLink || "",
                webPageIds: data.webPageIds,
                isActive: data.isActive ? 1 : 0,
                translations: data.translations.map((t) => ({
                    id: t.id,
                    languageCode: t.languageCode,
                    content: t.content,
                    backgroundImage: t.backgroundImage || ""
                }))
            };

            await popupService.updatePopup(Number(id), body);
            toast.success("Popup updated successfully");
            router.push("/system/popups");
        } catch (error: any) {
            toast.error(error?.message || "Failed to update popup");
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
            <h1 className='mb-4 text-2xl font-bold'>Update Popup</h1>

            <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
                {/* Content Information */}
                <div className='space-y-4 rounded-lg border p-6'>
                    <h2 className='mb-2 text-lg font-semibold'>
                        Content Information
                    </h2>
                    <div className='space-y-4'>
                        <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                            <div className='space-y-2'>
                                <Label>
                                    Start Date{" "}
                                    <span className='text-lg leading-0 text-red-500'>
                                        *
                                    </span>
                                </Label>
                                <Controller
                                    control={control}
                                    name='startDate'
                                    render={({ field }) => (
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <Button
                                                    variant={"outline"}
                                                    className={cn(
                                                        "w-full justify-start text-left font-normal",
                                                        !field.value &&
                                                            "text-muted-foreground"
                                                    )}
                                                >
                                                    <CalendarIcon className='mr-2 h-4 w-4' />
                                                    {field.value ? (
                                                        format(
                                                            field.value,
                                                            "PPP"
                                                        )
                                                    ) : (
                                                        <span>Pick a date</span>
                                                    )}
                                                </Button>
                                            </PopoverTrigger>
                                            <PopoverContent className='w-auto p-0'>
                                                <Calendar
                                                    mode='single'
                                                    selected={field.value}
                                                    onSelect={field.onChange}
                                                    disabled={(date) =>
                                                        date <
                                                        new Date("1900-01-01")
                                                    }
                                                    initialFocus
                                                />
                                            </PopoverContent>
                                        </Popover>
                                    )}
                                />
                                {errors.startDate && (
                                    <p className='text-sm text-red-500'>
                                        {errors.startDate.message}
                                    </p>
                                )}
                            </div>
                            <div className='space-y-2'>
                                <Label>
                                    End Date{" "}
                                    <span className='text-lg leading-0 text-red-500'>
                                        *
                                    </span>
                                </Label>
                                <Controller
                                    control={control}
                                    name='endDate'
                                    render={({ field }) => (
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <Button
                                                    variant={"outline"}
                                                    className={cn(
                                                        "w-full justify-start text-left font-normal",
                                                        !field.value &&
                                                            "text-muted-foreground"
                                                    )}
                                                >
                                                    <CalendarIcon className='mr-2 h-4 w-4' />
                                                    {field.value ? (
                                                        format(
                                                            field.value,
                                                            "PPP"
                                                        )
                                                    ) : (
                                                        <span>Pick a date</span>
                                                    )}
                                                </Button>
                                            </PopoverTrigger>
                                            <PopoverContent className='w-auto p-0'>
                                                <Calendar
                                                    mode='single'
                                                    selected={field.value}
                                                    onSelect={field.onChange}
                                                    disabled={(date) =>
                                                        date <
                                                        new Date("1900-01-01")
                                                    }
                                                    initialFocus
                                                />
                                            </PopoverContent>
                                        </Popover>
                                    )}
                                />
                                {errors.endDate && (
                                    <p className='text-sm text-red-500'>
                                        {errors.endDate.message}
                                    </p>
                                )}
                            </div>
                            <div className='space-y-2'>
                                <Label>
                                    Web Pages{" "}
                                    <span className='text-lg leading-0 text-red-500'>
                                        *
                                    </span>
                                </Label>
                                <Controller
                                    control={control}
                                    name='webPageIds'
                                    render={({ field }) => (
                                        <MultiSelect
                                            options={webPages.map((page) => ({
                                                label: page.name,
                                                value: page.id.toString()
                                            }))}
                                            onValueChange={(values) => {
                                                field.onChange(
                                                    values.map((v) => Number(v))
                                                );
                                            }}
                                            value={field.value.map(String)}
                                            placeholder='Select web pages'
                                            variant='inverted'
                                            animation={2}
                                            disabled={isLoadingPages}
                                        />
                                    )}
                                />
                                {errors.webPageIds && (
                                    <p className='text-sm text-red-500'>
                                        {errors.webPageIds.message}
                                    </p>
                                )}
                            </div>
                            <div className='space-y-2'>
                                <Label>
                                    Status{" "}
                                    <span className='text-lg leading-0 text-red-500'>
                                        *
                                    </span>
                                </Label>
                                <Controller
                                    control={control}
                                    name='isActive'
                                    render={({ field }) => (
                                        <Select
                                            value={
                                                field.value ? "true" : "false"
                                            }
                                            onValueChange={(value) =>
                                                field.onChange(value === "true")
                                            }
                                        >
                                            <SelectTrigger className='w-full'>
                                                <SelectValue placeholder='Select status' />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value='true'>
                                                    Active
                                                </SelectItem>
                                                <SelectItem value='false'>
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
                            <div className='col-span-2 space-y-2'>
                                <Label>Redirect Link</Label>
                                <Controller
                                    control={control}
                                    name='redirectLink'
                                    render={({ field }) => (
                                        <Input
                                            {...field}
                                            placeholder='https://example.com'
                                            className='w-full'
                                        />
                                    )}
                                />
                            </div>
                        </div>
                    </div>
                    <Tabs
                        value={lang}
                        onValueChange={(v) => setLang(v as Lang)}
                    >
                        <TabsList className='mb-4'>
                            <TabsTrigger value='en'>English</TabsTrigger>
                            <TabsTrigger value='my'>Myanmar</TabsTrigger>
                        </TabsList>
                        <TabsContent value='en'>
                            <div className='space-y-4'>
                                <div className='space-y-2'>
                                    <Label>
                                        Content (English){" "}
                                        <span className='text-lg leading-0 text-red-500'>
                                            *
                                        </span>
                                    </Label>
                                    <Controller
                                        control={control}
                                        name='translations.0.content'
                                        render={({ field }) => (
                                            <Textarea
                                                {...field}
                                                placeholder='Enter content in English'
                                                className='min-h-[100px] resize-none'
                                            />
                                        )}
                                    />
                                    {errors.translations?.[0]?.content && (
                                        <p className='text-sm text-red-500'>
                                            {
                                                errors.translations[0].content
                                                    .message
                                            }
                                        </p>
                                    )}
                                </div>
                            </div>
                        </TabsContent>
                        <TabsContent value='my'>
                            <div className='space-y-4'>
                                <div className='space-y-2'>
                                    <Label>
                                        Content (Myanmar){" "}
                                        <span className='text-lg leading-0 text-red-500'>
                                            *
                                        </span>
                                    </Label>
                                    <Controller
                                        control={control}
                                        name='translations.1.content'
                                        render={({ field }) => (
                                            <Textarea
                                                {...field}
                                                placeholder='Enter content in Myanmar'
                                                className='min-h-[100px] resize-none'
                                            />
                                        )}
                                    />
                                    {errors.translations?.[1]?.content && (
                                        <p className='text-sm text-red-500'>
                                            {
                                                errors.translations[1].content
                                                    .message
                                            }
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
                    <Tabs
                        value={lang}
                        onValueChange={(v) => setLang(v as Lang)}
                    >
                        <TabsList className='mb-4'>
                            <TabsTrigger value='en'>English</TabsTrigger>
                            <TabsTrigger value='my'>Myanmar</TabsTrigger>
                        </TabsList>
                        <TabsContent value='en'>
                            <div className='space-y-2'>
                                <Label>
                                    <span className='font-semibold'>
                                        Background Image
                                    </span>
                                </Label>
                                <ImageUpload
                                    trigger={trigger}
                                    fieldName='translations.0.backgroundImage'
                                    value={watch(
                                        "translations.0.backgroundImage"
                                    )}
                                    setValue={setValue}
                                    className='h-[250px] w-[180px]'
                                    description='Background Image (2:3 ratio)'
                                />
                                {errors.translations?.[0]?.backgroundImage && (
                                    <span className='text-sm text-red-500'>
                                        {
                                            errors.translations[0]
                                                .backgroundImage.message
                                        }
                                    </span>
                                )}
                            </div>
                        </TabsContent>
                        <TabsContent value='my'>
                            <div className='space-y-2'>
                                <Label>
                                    <span className='font-semibold'>
                                        Background Image
                                    </span>
                                </Label>
                                <ImageUpload
                                    trigger={trigger}
                                    fieldName='translations.1.backgroundImage'
                                    value={watch(
                                        "translations.1.backgroundImage"
                                    )}
                                    setValue={setValue}
                                    className='h-[250px] w-[180px]'
                                    description='Background Image (2:3 ratio)'
                                />
                                {errors.translations?.[1]?.backgroundImage && (
                                    <span className='text-sm text-red-500'>
                                        {
                                            errors.translations[1]
                                                .backgroundImage.message
                                        }
                                    </span>
                                )}
                            </div>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>

            {/* Fixed Footer with Submit Button */}
            <div className='flex justify-end gap-4'>
                <Button
                    type='button'
                    className='w-fit px-8 py-5'
                    variant='outline'
                    onClick={() => router.push("/system/popups")}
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
