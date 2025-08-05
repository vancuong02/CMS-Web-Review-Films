"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter, useParams } from "next/navigation";
import { useState, useEffect } from "react";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import cardService, { ICard } from "@/services/card.service";
import { ICardReq } from "@/types/card.type";

const cardSchema = z.object({
    cardNumber: z.string().min(1, "Card number is required"),
    cardSerial: z.string().min(1, "Card serial is required"),
    cardDenominationId: z.number().min(1, "Card denomination is required"),
    status: z.number().optional()
});

type CardFormData = z.infer<typeof cardSchema>;

export default function UpdateCard() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingDenomination, setIsLoadingDenomination] = useState(true);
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
            cardDenominationId: 0,
            status: 1
        }
    });

    // Load denomination from API
    useEffect(() => {
        const loadDenomination = async () => {
            try {
                setIsLoadingDenomination(true);
                const response = await cardService.getCards();
                setDenomination(response);
            } catch (error) {
                toast.error("Failed to load denomination");
            } finally {
                setIsLoadingDenomination(false);
            }
        };

        loadDenomination();
    }, []);

    useEffect(() => {
        const fetchCard = async () => {
            try {
                setIsLoading(true);
                const response = await cardService.getCardById(Number(id));
                const card = response;

                reset({
                    cardNumber: card.cardNumber,
                    cardSerial: card.cardSerial,
                    cardDenominationId: card.cardDenomination.id,
                    status: card.status
                });
            } catch (error: any) {
                toast.error("Failed to load card");
                router.push("/card");
            } finally {
                setIsLoading(false);
            }
        };

        if (id) {
            fetchCard();
        }
    }, [id, reset, router]);

    const onSubmit = async (data: CardFormData) => {
        try {
            setIsSubmitting(true);

            const body: ICardReq = {
                cardNumber: data.cardNumber,
                cardSerial: data.cardSerial,
                cardDenominationId: data.cardDenominationId,
                status: data.status
            };

            await cardService.updateCard(Number(id), body);
            toast.success("Card updated successfully");
            router.push("/card");
        } catch (error: any) {
            toast.error(error?.message || "Failed to update card");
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
            <h1 className='mb-4 text-2xl font-bold'>Update Card</h1>

            <div className='grid grid-cols-1 gap-6 md:grid-cols-1'>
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
                        {errors.cardNumber && (
                            <p className='text-sm text-red-500'>
                                {errors.cardNumber.message}
                            </p>
                        )}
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
                        {errors.cardSerial && (
                            <p className='text-sm text-red-500'>
                                {errors.cardSerial.message}
                            </p>
                        )}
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
                                    value={
                                        field.value ? String(field.value) : ""
                                    }
                                    onValueChange={(value) =>
                                        field.onChange(Number(value))
                                    }
                                    disabled={isLoadingDenomination}
                                >
                                    <SelectTrigger className='w-full'>
                                        <SelectValue
                                            placeholder={
                                                isLoadingDenomination
                                                    ? "Loading denomination..."
                                                    : "Select a denomination"
                                            }
                                        />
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
                                            <div className='text-muted-foreground px-2 py-1.5 text-sm'>
                                                No denomination available
                                            </div>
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

                    <div className='space-y-2'>
                        <Label>
                            Status <span className='text-red-500'>*</span>
                        </Label>
                        <Controller
                            control={control}
                            name='status'
                            render={({ field }) => (
                                <Select
                                    value={
                                        field.value !== undefined &&
                                        field.value !== null
                                            ? String(field.value)
                                            : ""
                                    }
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
                                        <SelectItem value='2'>Lock</SelectItem>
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
                    {isSubmitting ? "Updating..." : "Update"}
                </Button>
            </div>
        </form>
    );
}
