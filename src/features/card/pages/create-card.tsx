"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";

import cardService, { ICard } from "@/services/card.service";
import {
    Select,
    SelectItem,
    SelectContent,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";

const cardSchema = z.object({
    cardNumber: z.string().min(1, "Card number is required"),
    cardSerial: z.string().min(1, "Card serial is required"),
    cardDenominationId: z.string().min(1, "Card denomination is required")
});

type CardFormData = z.infer<typeof cardSchema>;

export default function CreateCardPage() {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isLoadingPages, setIsLoadingPages] = useState(true);
    const [denomination, setDenomination] = useState<ICard[]>([]);

    const {
        control,
        handleSubmit,
        formState: { errors },
        reset
    } = useForm<CardFormData>({
        resolver: zodResolver(cardSchema),
        defaultValues: {
            cardNumber: "",
            cardSerial: "",
            cardDenominationId: ""
        }
    });

    // Load web pages from API
    useEffect(() => {
        const loadDenomination = async () => {
            try {
                setIsLoadingPages(true);
                const response = await cardService.getCards();
                setDenomination(response);
            } catch (error) {
                toast.error("Failed to load denomination");
            } finally {
                setIsLoadingPages(false);
            }
        };

        loadDenomination();
    }, []);

    const onSubmit = async (data: CardFormData) => {
        setIsSubmitting(true);
        try {
            const payload = {
                cardNumber: data.cardNumber,
                cardSerial: data.cardSerial,
                cardDenominationId: Number(data.cardDenominationId)
            };

            await cardService.createCard(payload);
            toast.success("Create card successfully");
            reset();
            router.push("/card");
        } catch (error: any) {
            toast.error(
                error?.message || "Failed to create card. Please try again."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className='max-h-screen w-full space-y-6 overflow-auto rounded-lg p-6 pb-20'
        >
            <h1 className='mb-4 text-2xl font-bold'>Create Card</h1>

            <div className='grid grid-cols-1 gap-6 md:grid-cols-1'>
                {/* Content Information */}
                <div className='space-y-4 rounded-lg border p-6'>
                    <div className='space-y-2'>
                        <Label>
                            Card Number <span className='text-red-500'>*</span>
                        </Label>
                        <Controller
                            control={control}
                            name='cardNumber'
                            render={({ field }) => (
                                <Input
                                    {...field}
                                    placeholder='Enter card number'
                                    className='w-full'
                                />
                            )}
                        />
                    </div>
                    <div className='space-y-2'>
                        <Label>
                            Card Serial <span className='text-red-500'>*</span>
                        </Label>
                        <Controller
                            control={control}
                            name='cardSerial'
                            render={({ field }) => (
                                <Input
                                    {...field}
                                    placeholder='Enter card serial'
                                    className='w-full'
                                />
                            )}
                        />
                    </div>
                    <div className='space-y-2'>
                        <Label>
                            Denomination <span className='text-red-500'>*</span>
                        </Label>
                        <Controller
                            control={control}
                            name='cardDenominationId'
                            render={({ field }) => (
                                <Select
                                    value={field.value}
                                    onValueChange={field.onChange}
                                    disabled={isLoadingPages}
                                >
                                    <SelectTrigger className='w-full'>
                                        <SelectValue placeholder='Select denomination' />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {denomination.length > 0 ? (
                                            denomination.map((item) => (
                                                <SelectItem
                                                    key={item.id}
                                                    value={String(item.id)}
                                                >
                                                    {item.name}
                                                </SelectItem>
                                            ))
                                        ) : (
                                            <SelectItem value='no-data'>
                                                No denomination available
                                            </SelectItem>
                                        )}
                                    </SelectContent>
                                </Select>
                            )}
                        />
                        {errors.cardDenominationId && (
                            <p className='text-sm text-red-500'>
                                {errors.cardDenominationId.message}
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
                    onClick={() => router.push("/card")}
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
