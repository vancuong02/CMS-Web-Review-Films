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
import { useCallback, useState, useEffect } from "react";
import { Textarea } from "@/components/ui/textarea";
import luckyDrawService from "@/services/lucky-draw.service";
import {
    Popover,
    PopoverContent,
    PopoverTrigger
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { CalendarIcon } from "lucide-react";
import { format, formatDate } from "date-fns";
import { Calendar as UiCalendar } from "@/components/ui/calendar";
import { Editor } from "@/components/ui/editor";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectValue,
    SelectTrigger
} from "@/components/ui/select";

const luckyDrawSchema = z.object({
    names: z.object({
        en: z.string().min(1, "English name is required"),
        my: z.string().min(1, "Myanmar name is required")
    }),
    startTime: z.string().min(1, "Start time is required"),
    endTime: z.string().min(1, "End time is required"),
    status: z.number().min(0, "Status is required").default(1),
    limitReward: z.coerce.number().min(0, "Limit reward  is required"),
    rules: z.object({
        en: z.string().min(1, "English rule is required"),
        my: z.string().min(1, "Myanmar rule is required")
    })
});

type LuckyDrawFormData = z.infer<typeof luckyDrawSchema>;
type Lang = "en" | "my";

function getDaySuffix(day: number) {
    if (day >= 11 && day <= 13) return "th";
    switch (day % 10) {
        case 1:
            return "st";
        case 2:
            return "nd";
        case 3:
            return "rd";
        default:
            return "th";
    }
}

export default function UpdateLuckyDrawPage() {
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
        reset
    } = useForm<LuckyDrawFormData>({
        resolver: zodResolver(luckyDrawSchema),
        defaultValues: {
            names: { en: "", my: "" },
            startTime: "",
            endTime: "",
            limitReward: 1,
            status: 1,
            rules: { en: "", my: "" }
        }
    });

    useEffect(() => {
        const fetchLuckyDraw = async () => {
            if (!id) return;
            try {
                setIsLoading(true);
                const res = await luckyDrawService.getLuckyDrawsByPoolId(
                    Number(id)
                );

                const nameEn =
                    res.names?.find((t) => t.languageCode === "en")?.name || "";
                const nameMy =
                    res.names?.find((t) => t.languageCode === "my")?.name || "";
                const ruleEn =
                    res.rule?.descriptions?.find(
                        (t: any) => t.languageCode === "en"
                    )?.description || "";
                const ruleMy =
                    res.rule?.descriptions?.find((t) => t.languageCode === "my")
                        ?.description || "";

                reset({
                    names: { en: nameEn, my: nameMy },
                    rules: { en: ruleEn, my: ruleMy },
                    startTime: res.startTime,
                    endTime: res.endTime,
                    limitReward: res.limitReward,
                    status: res.status === 1 ? 1 : 0
                });
            } catch (error: any) {
                toast.error("Failed to load lucky draw data");
            } finally {
                setIsLoading(false);
            }
        };
        fetchLuckyDraw();
    }, [id, reset]);

    const renderEditor = useCallback(
        ({ field }: { field: any }) => (
            <Editor
                value={field.value || ""}
                onChange={(value) => field.onChange(value)}
                placeholder={
                    lang === "en"
                        ? "Enter rules in English"
                        : "Enter rules in Myanmar"
                }
                size='sm'
                className='min-h-[300px] resize-none'
            />
        ),
        [lang]
    );

    const onSubmit = async (data: LuckyDrawFormData) => {
        try {
            setIsSubmitting(true);

            const body: any = {
                names: [
                    { name: data.names.en, languageCode: "en" },
                    { name: data.names.my, languageCode: "my" }
                ],
                startTime: data.startTime
                    ? formatDate(new Date(data.startTime), "dd/MM/yyyy")
                    : "",
                endTime: data.endTime
                    ? formatDate(new Date(data.endTime), "dd/MM/yyyy")
                    : "",
                limitReward: data.limitReward,
                status: data.status,
                rules: [
                    { description: data.rules.en, languageCode: "en" },
                    { description: data.rules.my, languageCode: "my" }
                ]
            };

            await luckyDrawService.updateLuckyDraw(Number(id), body);
            toast.success("Lucky draw updated successfully");
            router.push("/lucky-event-management/lucky-draw?tab=list");
        } catch (error: any) {
            toast.error(error?.message || "Failed to update lucky draw");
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
            <h1 className='mb-4 text-2xl font-bold'>Update Lucky Draw</h1>

            <div className='grid grid-cols-1 gap-6 md:grid-cols-1'>
                <div className='space-y-4 rounded-lg border p-6'>
                    <h2 className='mb-2 text-lg font-semibold'></h2>
                    <div className='grid grid-cols-1 gap-4 md:grid-cols-4'>
                        <div className='space-y-2'>
                            <Label>
                                Start Time{" "}
                                <span className='text-lg leading-0 text-red-500'>
                                    *
                                </span>
                            </Label>
                            <Controller
                                control={control}
                                name='startTime'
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
                                                    (() => {
                                                        const date = new Date(
                                                            field.value
                                                        );
                                                        const month = format(
                                                            date,
                                                            "LLLL"
                                                        );
                                                        const day =
                                                            date.getDate();
                                                        const year =
                                                            date.getFullYear();
                                                        return `${month} ${day}${getDaySuffix(day)}, ${year}`;
                                                    })()
                                                ) : (
                                                    <span>Pick a date</span>
                                                )}
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className='w-auto p-0'>
                                            <UiCalendar
                                                mode='single'
                                                selected={
                                                    field.value
                                                        ? new Date(field.value)
                                                        : undefined
                                                }
                                                onSelect={(date) => {
                                                    if (date) {
                                                        const localDate =
                                                            new Date(
                                                                date.getTime() -
                                                                    date.getTimezoneOffset() *
                                                                        60000
                                                            );
                                                        field.onChange(
                                                            localDate
                                                                .toISOString()
                                                                .slice(0, 10)
                                                        );
                                                    } else {
                                                        field.onChange("");
                                                    }
                                                }}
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
                            {errors.startTime && (
                                <p className='text-sm text-red-500'>
                                    {errors.startTime.message}
                                </p>
                            )}
                        </div>
                        <div className='space-y-2'>
                            <Label>
                                End Time{" "}
                                <span className='text-lg leading-0 text-red-500'>
                                    *
                                </span>
                            </Label>
                            <Controller
                                control={control}
                                name='endTime'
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
                                                    (() => {
                                                        const date = new Date(
                                                            field.value
                                                        );
                                                        const month = format(
                                                            date,
                                                            "LLLL"
                                                        );
                                                        const day =
                                                            date.getDate();
                                                        const year =
                                                            date.getFullYear();
                                                        return `${month} ${day}${getDaySuffix(day)}, ${year}`;
                                                    })()
                                                ) : (
                                                    <span>Pick a date</span>
                                                )}
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className='w-auto p-0'>
                                            <UiCalendar
                                                mode='single'
                                                selected={
                                                    field.value
                                                        ? new Date(field.value)
                                                        : undefined
                                                }
                                                onSelect={(date) => {
                                                    if (date) {
                                                        const localDate =
                                                            new Date(
                                                                date.getTime() -
                                                                    date.getTimezoneOffset() *
                                                                        60000
                                                            );
                                                        field.onChange(
                                                            localDate
                                                                .toISOString()
                                                                .slice(0, 10)
                                                        );
                                                    } else {
                                                        field.onChange("");
                                                    }
                                                }}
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
                            {errors.endTime && (
                                <p className='text-sm text-red-500'>
                                    {errors.endTime.message}
                                </p>
                            )}
                        </div>
                        <div className='space-y-2'>
                            <Label>
                                Limit Reward{" "}
                                <span className='text-lg leading-0 text-red-500'>
                                    *
                                </span>
                            </Label>
                            <Controller
                                control={control}
                                name='limitReward'
                                render={({ field }) => (
                                    <Input
                                        {...field}
                                        placeholder='Enter limit reward'
                                        className='w-full'
                                        type='number'
                                    />
                                )}
                            />
                            {errors.limitReward && (
                                <p className='text-sm text-red-500'>
                                    {errors.limitReward.message}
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
                                name='status'
                                render={({ field }) => (
                                    <Select
                                        value={String(field.value)}
                                        onValueChange={(value) =>
                                            field.onChange(Number(value))
                                        }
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
                            {errors.status && (
                                <p className='text-sm text-red-500'>
                                    {errors.status.message}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
                <div className='space-y-4 rounded-lg border p-6'>
                    <h2 className='mb-2 text-lg font-semibold'>
                        Lucky Draw Information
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
                                        Name (English)
                                        <span className='text-lg leading-0 text-red-500'>
                                            *
                                        </span>
                                    </Label>
                                    <Controller
                                        control={control}
                                        name='names.en'
                                        render={({ field }) => (
                                            <Textarea
                                                {...field}
                                                placeholder='Enter name in English'
                                                className='min-h-[100px] resize-none'
                                            />
                                        )}
                                    />
                                    {errors.names?.en && (
                                        <p className='text-sm text-red-500'>
                                            {errors.names.en.message}
                                        </p>
                                    )}
                                </div>
                                <div className='space-y-2'>
                                    <Label>
                                        Rules (English)
                                        <span className='text-lg leading-0 text-red-500'>
                                            *
                                        </span>
                                    </Label>
                                    <Controller
                                        control={control}
                                        name='rules.en'
                                        render={renderEditor}
                                    />
                                    {errors.rules?.en && (
                                        <p className='text-sm text-red-500'>
                                            {errors.rules.en.message}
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
                                        name='names.my'
                                        render={({ field }) => (
                                            <Textarea
                                                {...field}
                                                placeholder='Enter name in Myanmar'
                                                className='min-h-[100px] resize-none'
                                            />
                                        )}
                                    />
                                    {errors.names?.my && (
                                        <p className='text-sm text-red-500'>
                                            {errors.names.my.message}
                                        </p>
                                    )}
                                </div>
                                <div className='space-y-2'>
                                    <Label>
                                        Rules (Myanmar)
                                        <span className='text-lg leading-0 text-red-500'>
                                            *
                                        </span>
                                    </Label>
                                    <Controller
                                        control={control}
                                        name='rules.my'
                                        render={renderEditor}
                                    />
                                    {errors.rules?.my && (
                                        <p className='text-sm text-red-500'>
                                            {errors.rules.my.message}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
            <div className='flex justify-end gap-4'>
                <Button
                    type='button'
                    className='w-fit px-8 py-5'
                    variant='outline'
                    onClick={() =>
                        router.push(
                            "/lucky-event-management/lucky-draw?tab=list"
                        )
                    }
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
