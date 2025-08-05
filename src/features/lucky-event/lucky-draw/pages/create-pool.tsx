"use client";

import { Button } from "@/components/ui/button";

import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import luckyDrawService from "@/services/lucky-draw.service";
import { format, formatDate } from "date-fns";
import { Calendar as UiCalendar } from "@/components/ui/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger
} from "@/components/ui/popover";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const poolSchema = z.object({
    type: z.enum(["WEEK", "MONTH"], {
        required_error: "Type is required"
    }),
    fromTime: z.string().min(1, "From time is required"),
    toTime: z.string().min(1, "To time is required"),
    labels: z.array(
        z.object({
            name: z.string().min(1, "Name is required"),
            description: z.string().nullable(),
            languageCode: z.string()
        })
    )
});

type LuckyDrawFormData = z.infer<typeof poolSchema>;

type Lang = "en" | "my";

// Helper to get day suffix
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

export default function CreatePoolLuckyDrawPage() {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [lang, setLang] = useState<Lang>("en");
    const params = useParams();
    const id = Number(params.id);

    const {
        control,
        handleSubmit,
        formState: { errors },
        reset
    } = useForm<LuckyDrawFormData>({
        resolver: zodResolver(poolSchema),
        defaultValues: {
            type: "WEEK",
            fromTime: "",
            toTime: "",
            labels: [
                { name: "", description: "", languageCode: "en" },
                { name: "", description: "", languageCode: "my" }
            ]
        }
    });

    const onSubmit = async (data: LuckyDrawFormData) => {
        setIsSubmitting(true);
        try {
            const body = {
                fromTime: data.fromTime
                    ? formatDate(new Date(data.fromTime), "dd/MM/yyyy")
                    : "",
                toTime: data.toTime
                    ? formatDate(new Date(data.toTime), "dd/MM/yyyy")
                    : "",
                type: data.type,
                periodId: id,
                labels: data.labels.map((label) => ({
                    ...label,
                    description: label.description || null
                }))
            };

            await luckyDrawService.createPoolLuckyDraw(body);
            toast.success("Create pool lucky draw successfully");
            reset();
            router.push(`/lucky-event-management/lucky-draw/list-pool/${id}`);
        } catch (error: any) {
            toast.error(error?.message || "Failed to create pool lucky draw");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className='max-h-screen space-y-6 overflow-auto rounded-lg p-6 pb-20'
        >
            <h1 className='mb-4 text-2xl font-bold'>Create Pool Lucky Draw</h1>

            <div className='grid grid-cols-1 gap-6 md:grid-cols-1'>
                {/* Media Files */}
                <div className='space-y-4 rounded-lg border p-6'>
                    <h2 className='mb-2 text-lg font-semibold'></h2>
                    <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
                        <div className='space-y-2'>
                            <Label>
                                From Time{" "}
                                <span className='text-lg leading-0 text-red-500'>
                                    *
                                </span>
                            </Label>

                            <Controller
                                control={control}
                                name='fromTime'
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
                            {errors.fromTime && (
                                <p className='text-sm text-red-500'>
                                    {errors.fromTime.message}
                                </p>
                            )}
                        </div>
                        <div className='space-y-2'>
                            <Label>
                                To Time{" "}
                                <span className='text-lg leading-0 text-red-500'>
                                    *
                                </span>
                            </Label>
                            <Controller
                                control={control}
                                name='toTime'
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
                            {errors.toTime && (
                                <p className='text-sm text-red-500'>
                                    {errors.toTime.message}
                                </p>
                            )}
                        </div>

                        <div className='space-y-2'>
                            <Label>
                                Type{" "}
                                <span className='text-lg leading-0 text-red-500'>
                                    *
                                </span>
                            </Label>

                            <Controller
                                control={control}
                                name='type'
                                render={({ field }) => (
                                    <Select
                                        value={field.value}
                                        onValueChange={field.onChange}
                                    >
                                        <SelectTrigger className='w-full'>
                                            <SelectValue
                                                placeholder={"Select a type"}
                                            />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {["WEEK", "MONTH"].map((type) => (
                                                <SelectItem
                                                    key={type}
                                                    value={type}
                                                >
                                                    {type}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                            {errors.type && (
                                <p className='text-sm text-red-500'>
                                    {errors.type.message}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
                {/* Content Information */}
                <div className='space-y-4 rounded-lg border p-6'>
                    <h2 className='mb-2 text-lg font-semibold'>
                        Pool Lucky Draw Information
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
                                        name='labels.0.name'
                                        render={({ field }) => (
                                            <Textarea
                                                {...field}
                                                placeholder='Enter name in English'
                                                className='min-h-[100px] resize-none'
                                            />
                                        )}
                                    />
                                    {errors.labels?.[0]?.name && (
                                        <p className='text-sm text-red-500'>
                                            {errors.labels[0].name.message}
                                        </p>
                                    )}
                                </div>
                                <div className='space-y-2'>
                                    <Label>Description (English)</Label>
                                    <Controller
                                        control={control}
                                        name='labels.0.description'
                                        render={({ field }) => (
                                            <Textarea
                                                {...field}
                                                value={field.value || ""}
                                                placeholder='Enter description in English'
                                                className='min-h-[100px] resize-none'
                                            />
                                        )}
                                    />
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
                                        name='labels.1.name'
                                        render={({ field }) => (
                                            <Textarea
                                                {...field}
                                                placeholder='Enter name in Myanmar'
                                                className='min-h-[100px] resize-none'
                                            />
                                        )}
                                    />
                                    {errors.labels?.[1]?.name && (
                                        <p className='text-sm text-red-500'>
                                            {errors.labels[1].name.message}
                                        </p>
                                    )}
                                </div>
                                <div className='space-y-2'>
                                    <Label>Description (Myanmar)</Label>
                                    <Controller
                                        control={control}
                                        name='labels.1.description'
                                        render={({ field }) => (
                                            <Textarea
                                                {...field}
                                                value={field.value || ""}
                                                placeholder='Enter description in Myanmar'
                                                className='min-h-[100px] resize-none'
                                            />
                                        )}
                                    />
                                </div>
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
                    onClick={() =>
                        router.push(
                            `/lucky-event-management/lucky-draw/list-pool/${id}`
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
                    {isSubmitting ? "Creating..." : "Create"}
                </Button>
            </div>
        </form>
    );
}
