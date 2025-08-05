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
import luckyDrawService from "@/services/lucky-draw.service";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";

const rankingSchema = z.object({
    prizeLevel: z.coerce.number().min(1, "Prize level is required"),
    type: z.enum(["WEEK", "MONTH"], {
        required_error: "Type is required"
    }),
    levelNames: z.object({
        en: z.string().min(1, "English name is required"),
        my: z.string().min(1, "Myanmar name is required")
    }),
    quantity: z.string().min(1, "Quantity is required")
});

type LuckyDrawFormData = z.infer<typeof rankingSchema>;
type Lang = "en" | "my";

export default function UpdateRankingLuckyDraw() {
    const router = useRouter();
    const params = useParams();
    const id = params.id;
    const eventId = params.eventId;
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [lang, setLang] = useState<Lang>("en");

    const {
        control,
        handleSubmit,
        formState: { errors },
        reset
    } = useForm<LuckyDrawFormData>({
        resolver: zodResolver(rankingSchema),
        defaultValues: {
            prizeLevel: 1,
            type: "WEEK",
            levelNames: {
                en: "",
                my: ""
            },
            quantity: "1"
        }
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await luckyDrawService.getRankingLuckyDrawById(
                    Number(id)
                );
                const data = response;

                reset({
                    prizeLevel: data.prizeLevel,
                    type: data.type as "WEEK" | "MONTH",
                    levelNames: {
                        en:
                            data.levelNames.find(
                                (item: any) => item.languageCode === "en"
                            )?.name || "",
                        my:
                            data.levelNames.find(
                                (item: any) => item.languageCode === "my"
                            )?.name || ""
                    },
                    quantity: data.quantity?.toString() || "1"
                });
            } catch (error) {
                toast.error("Failed to fetch ranking data");
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [id, reset]);

    const onSubmit = async (data: LuckyDrawFormData) => {
        try {
            setIsSubmitting(true);

            const body: any = {
                prizeLevel: data.prizeLevel,
                type: data.type,
                names: [
                    { name: data.levelNames.en, languageCode: "en" },
                    { name: data.levelNames.my, languageCode: "my" }
                ],
                quantity: data.quantity
            };

            await luckyDrawService.updateRankingLuckyDraw(Number(id), body);
            toast.success("Ranking updated successfully");
            router.push(
                `/lucky-event-management/lucky-draw/list-prize-tier/${eventId}`
            );
        } catch (error: any) {
            toast.error(
                error?.response?.data?.message || "Failed to update ranking"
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
            <h1 className='mb-4 text-2xl font-bold'>
                Update Prize Tier Lucky Draw
            </h1>

            <div className='grid grid-cols-1 gap-6 md:grid-cols-1'>
                {/* Media Files */}
                <div className='space-y-4 rounded-lg border p-6'>
                    <h2 className='mb-2 text-lg font-semibold'></h2>
                    <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
                        <div className='space-y-2'>
                            <Label>
                                Prize Level
                                <span className='text-lg leading-0 text-red-500'>
                                    *
                                </span>
                            </Label>
                            <Controller
                                control={control}
                                name='prizeLevel'
                                render={({ field }) => (
                                    <Input
                                        {...field}
                                        placeholder='Enter prize level'
                                        className='w-full'
                                    />
                                )}
                            />
                            {errors.prizeLevel && (
                                <p className='text-sm text-red-500'>
                                    {errors.prizeLevel.message}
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

                        <div className='space-y-2'>
                            <Label>
                                Quantity
                                <span className='text-lg leading-0 text-red-500'>
                                    *
                                </span>
                            </Label>
                            <Controller
                                control={control}
                                name='quantity'
                                render={({ field }) => (
                                    <Input
                                        {...field}
                                        placeholder='Enter quantity'
                                        className='w-full'
                                    />
                                )}
                            />

                            {errors.quantity && (
                                <p className='text-sm text-red-500'>
                                    {errors.quantity.message}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
                {/* Content Information */}
                <div className='space-y-4 rounded-lg border p-6'>
                    <h2 className='mb-2 text-lg font-semibold'>
                        Prize Tier Lucky Draw Information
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
                                        name='levelNames.en'
                                        render={({ field }) => (
                                            <Textarea
                                                {...field}
                                                placeholder='Enter name in English'
                                                className='min-h-[100px] resize-none'
                                            />
                                        )}
                                    />
                                    {errors.levelNames?.en && (
                                        <p className='text-sm text-red-500'>
                                            {errors.levelNames.en.message}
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
                                        name='levelNames.my'
                                        render={({ field }) => (
                                            <Textarea
                                                {...field}
                                                placeholder='Enter name in Myanmar'
                                                className='min-h-[100px] resize-none'
                                            />
                                        )}
                                    />
                                    {errors.levelNames?.my && (
                                        <p className='text-sm text-red-500'>
                                            {errors.levelNames.my.message}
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
                            `/lucky-event-management/lucky-draw/list-prize-tier/${eventId}`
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
