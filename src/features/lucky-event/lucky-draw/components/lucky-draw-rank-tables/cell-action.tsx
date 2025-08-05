"use client";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
    IconDotsVertical,
    IconTrash,
    IconGift,
    IconEdit
} from "@tabler/icons-react";

import { IRankingLuckyDraw } from "@/types/lucky-draw.type";
import { AlertModal } from "@/components/modal/alert-modal";
import { toast } from "sonner";
import luckyDrawService from "@/services/lucky-draw.service";
import cardService from "@/services/card.service";
import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Controller } from "react-hook-form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import packageBonusService from "@/services/packageBonus.service";
import { ImageUpload } from "@/components/upload/image-upload";
import { useParams, useRouter } from "next/navigation";
import { PERMISSIONS } from "@/config/permissions";
import ProtectedRole from "@/components/ProtectedRole";

interface CellActionProps {
    data: IRankingLuckyDraw;
    fetchLuckyDrawsRanking: () => Promise<void>;
}

interface ICard {
    id: number;
    name: string;
    code: string;
    amount: string;
}

interface IPackageBonus {
    id: number;
    packageCode: string;
}

type Lang = "en" | "my";

const prizeSchema = z.object({
    type: z.string().min(1, "Prize type is required"),
    spinCount: z.string().optional(),
    icon: z.string().optional(),
    packageCode: z.string().optional(),
    cardDenominationCode: z.string().optional(),
    name: z.object({
        en: z.string().min(1, "English name is required"),
        my: z.string().min(1, "Myanmar name is required")
    }),
    description: z.object({
        en: z.string().optional(),
        my: z.string().optional()
    }),
    prizeQuantity: z.string().min(1, "Quantity is required")
});

type PrizeFormData = z.infer<typeof prizeSchema>;

export const CellAction: React.FC<CellActionProps> = ({
    data,
    fetchLuckyDrawsRanking
}) => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [openConfirm, setOpenConfirm] = useState(false);
    const [openAddPrize, setOpenAddPrize] = useState(false);
    const [cards, setCards] = useState<ICard[]>([]);
    const [packageBonuses, setPackageBonuses] = useState<IPackageBonus[]>([]);
    const [isLoadingCards, setIsLoadingCards] = useState(false);
    const [isLoadingPackages, setIsLoadingPackages] = useState(false);
    const [lang, setLang] = useState<Lang>("en");

    const router = useRouter();
    const params = useParams();
    const eventId = params.eventId;

    const {
        control,
        handleSubmit,
        formState: { errors },
        watch,
        reset,
        setValue,
        trigger
    } = useForm<PrizeFormData>({
        resolver: zodResolver(prizeSchema),
        defaultValues: {
            type: "",
            spinCount: "",
            packageCode: "",
            cardDenominationCode: "",
            icon: "",
            name: {
                en: "",
                my: ""
            },
            description: {
                en: "",
                my: ""
            },
            prizeQuantity: "1"
        }
    });

    const prizeType = watch("type");

    useEffect(() => {
        if (prizeType === "CARD") {
            fetchCards();
        } else if (prizeType === "PACKAGE") {
            fetchPackageBonuses();
        }
    }, [prizeType]);

    const fetchCards = async () => {
        try {
            setIsLoadingCards(true);
            const response = await cardService.getCards();
            setCards(response);
        } catch (error) {
            toast.error("Failed to fetch cards");
        } finally {
            setIsLoadingCards(false);
        }
    };

    const fetchPackageBonuses = async () => {
        try {
            setIsLoadingPackages(true);
            const response = await packageBonusService.getPackageBonuses();
            setPackageBonuses(response);
        } catch (error) {
            toast.error("Failed to fetch package bonuses");
        } finally {
            setIsLoadingPackages(false);
        }
    };

    const handleDeleteRanking = async () => {
        setIsSubmitting(true);
        try {
            await luckyDrawService.deleteRankingLuckyDraw(data.id);
            toast.success("Ranking deleted successfully");
            await fetchLuckyDrawsRanking();
        } catch (error) {
            toast.error("Failed to delete ranking");
        } finally {
            setIsSubmitting(false);
            setOpenConfirm(false);
        }
    };

    const onSubmit = async (formData: PrizeFormData) => {
        setIsSubmitting(true);
        try {
            const prizeData = {
                type: formData.type,
                icon: formData.icon,
                spinCount:
                    formData.type === "SPIN_ROLL"
                        ? Number(formData.spinCount)
                        : null,
                packageCode:
                    formData.type === "PACKAGE" ? formData.packageCode : null,
                cardDenominationCode:
                    formData.type === "CARD"
                        ? formData.cardDenominationCode
                        : null,
                labels: [
                    {
                        name: formData.name.en,
                        description: formData.description.en,
                        languageCode: "en"
                    },
                    {
                        name: formData.name.my,
                        description: formData.description.my,
                        languageCode: "my"
                    }
                ],
                prizeQuantity: formData.prizeQuantity
            };

            await luckyDrawService.addPrizeToRanking(data.id, prizeData);
            toast.success("Prize added successfully");
            await fetchLuckyDrawsRanking();
            setOpenAddPrize(false);
            reset();
        } catch (error) {
            toast.error("Failed to add prize");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
            <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                    <Button variant='ghost' className='h-8 w-8 p-0'>
                        <span className='sr-only'>Open menu</span>
                        <IconDotsVertical className='h-4 w-4' />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align='end'>
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <ProtectedRole id={PERMISSIONS.LuckyDraw.roles.addPrize}>
                        <DropdownMenuItem onClick={() => setOpenAddPrize(true)}>
                            <IconGift className='mr-2 h-4 w-4' /> Add Prize
                        </DropdownMenuItem>
                    </ProtectedRole>
                    <ProtectedRole
                        id={PERMISSIONS.LuckyDraw.roles.updatePrizeTier}
                    >
                        <DropdownMenuItem
                            onClick={() =>
                                router.push(
                                    `/lucky-event-management/lucky-draw/list-prize-tier/${eventId}/update/${data.id}`
                                )
                            }
                        >
                            <IconEdit className='mr-2 h-4 w-4' /> Update
                        </DropdownMenuItem>
                    </ProtectedRole>
                    <ProtectedRole
                        id={PERMISSIONS.LuckyDraw.roles.deletePrizeTier}
                    >
                        <DropdownMenuItem onClick={() => setOpenConfirm(true)}>
                            <IconTrash className='mr-2 h-4 w-4' /> Delete
                        </DropdownMenuItem>
                    </ProtectedRole>
                </DropdownMenuContent>
            </DropdownMenu>

            <AlertModal
                isOpen={openConfirm}
                loading={isSubmitting}
                onConfirm={handleDeleteRanking}
                onClose={() => setOpenConfirm(false)}
                title='Are you sure you want to delete this prize tier?'
                description='This action cannot be undone. Please confirm if you want to proceed with the deletion.'
            />

            <Dialog open={openAddPrize} onOpenChange={setOpenAddPrize}>
                <DialogContent className='sm:max-w-[1200px]'>
                    <DialogHeader>
                        <DialogTitle>Add New Prize</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <div className='grid grid-cols-1 gap-6 md:grid-cols-3'>
                            {/* Content Information */}
                            <div className='space-y-4 rounded-lg border p-6'>
                                <h2 className='mb-2 text-lg font-semibold'>
                                    Content Information
                                </h2>
                                <div className='space-y-4'>
                                    <div className='flex flex-col gap-2'>
                                        <ImageUpload
                                            trigger={trigger}
                                            fieldName='icon'
                                            value={watch("icon")}
                                            setValue={setValue}
                                            className='h-[250px] w-[180px]'
                                            description='Icon (2:3 ratio)'
                                        />
                                    </div>

                                    <div className='space-y-2'>
                                        <Label>
                                            Quantity
                                            <span className='text-red-500'>
                                                *
                                            </span>
                                        </Label>
                                        <Controller
                                            control={control}
                                            name='prizeQuantity'
                                            render={({ field }) => (
                                                <Input
                                                    {...field}
                                                    placeholder='Enter quantity'
                                                />
                                            )}
                                        />
                                        {errors.prizeQuantity && (
                                            <p className='text-sm text-red-500'>
                                                {errors.prizeQuantity.message}
                                            </p>
                                        )}
                                    </div>

                                    <div className='space-y-2'>
                                        <Label>
                                            Prize Type
                                            <span className='text-red-500'>
                                                *
                                            </span>
                                        </Label>
                                        <Controller
                                            control={control}
                                            name='type'
                                            render={({ field }) => (
                                                <Select
                                                    value={field.value}
                                                    onValueChange={
                                                        field.onChange
                                                    }
                                                >
                                                    <SelectTrigger className='w-full'>
                                                        <SelectValue placeholder='Select prize type' />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value='PACKAGE'>
                                                            Package
                                                        </SelectItem>
                                                        <SelectItem value='CARD'>
                                                            Card
                                                        </SelectItem>
                                                        <SelectItem value='SPIN_ROLL'>
                                                            Spin Roll
                                                        </SelectItem>
                                                        <SelectItem value='OTHER'>
                                                            Other
                                                        </SelectItem>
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

                                    {prizeType === "PACKAGE" && (
                                        <div className='space-y-2'>
                                            <Label>Package Bonus</Label>
                                            <Controller
                                                control={control}
                                                name='packageCode'
                                                render={({ field }) => (
                                                    <Select
                                                        value={field.value}
                                                        onValueChange={
                                                            field.onChange
                                                        }
                                                        disabled={
                                                            isLoadingPackages
                                                        }
                                                    >
                                                        <SelectTrigger className='w-full'>
                                                            <SelectValue placeholder='Select package bonus' />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {packageBonuses.map(
                                                                (pkg) => (
                                                                    <SelectItem
                                                                        key={
                                                                            pkg.id
                                                                        }
                                                                        value={
                                                                            pkg.packageCode
                                                                        }
                                                                    >
                                                                        {
                                                                            pkg.packageCode
                                                                        }
                                                                    </SelectItem>
                                                                )
                                                            )}
                                                        </SelectContent>
                                                    </Select>
                                                )}
                                            />
                                            {errors.packageCode && (
                                                <p className='text-sm text-red-500'>
                                                    {errors.packageCode.message}
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    {prizeType === "CARD" && (
                                        <div className='space-y-2'>
                                            <Label>Card Denomination</Label>
                                            <Controller
                                                control={control}
                                                name='cardDenominationCode'
                                                render={({ field }) => (
                                                    <Select
                                                        value={field.value}
                                                        onValueChange={
                                                            field.onChange
                                                        }
                                                        disabled={
                                                            isLoadingCards
                                                        }
                                                    >
                                                        <SelectTrigger className='w-full'>
                                                            <SelectValue placeholder='Select card denomination' />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {cards.map(
                                                                (card) => (
                                                                    <SelectItem
                                                                        key={
                                                                            card.id
                                                                        }
                                                                        value={
                                                                            card.code
                                                                        }
                                                                    >
                                                                        {
                                                                            card.name
                                                                        }{" "}
                                                                        -{" "}
                                                                        {
                                                                            card.amount
                                                                        }
                                                                    </SelectItem>
                                                                )
                                                            )}
                                                        </SelectContent>
                                                    </Select>
                                                )}
                                            />
                                            {errors.cardDenominationCode && (
                                                <p className='text-sm text-red-500'>
                                                    {
                                                        errors
                                                            .cardDenominationCode
                                                            .message
                                                    }
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    {prizeType === "SPIN_ROLL" && (
                                        <div className='space-y-2'>
                                            <Label>Spin Count</Label>
                                            <Controller
                                                control={control}
                                                name='spinCount'
                                                render={({ field }) => (
                                                    <Input
                                                        {...field}
                                                        type='number'
                                                        placeholder='Enter spin count'
                                                    />
                                                )}
                                            />
                                            {errors.spinCount && (
                                                <p className='text-sm text-red-500'>
                                                    {errors.spinCount.message}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Prize Details */}
                            <div className='space-y-4 rounded-lg border p-6'>
                                <h2 className='mb-2 text-lg font-semibold'>
                                    Prize Details
                                </h2>
                                <Tabs
                                    value={lang}
                                    onValueChange={(v) => setLang(v as Lang)}
                                >
                                    <TabsList className='mb-4'>
                                        <TabsTrigger value='en'>
                                            English
                                        </TabsTrigger>
                                        <TabsTrigger value='my'>
                                            Myanmar
                                        </TabsTrigger>
                                    </TabsList>
                                    <TabsContent value='en'>
                                        <div className='space-y-4'>
                                            <div className='space-y-2'>
                                                <Label>
                                                    Name (English)
                                                    <span className='text-red-500'>
                                                        *
                                                    </span>
                                                </Label>
                                                <Controller
                                                    control={control}
                                                    name='name.en'
                                                    render={({ field }) => (
                                                        <Input
                                                            {...field}
                                                            placeholder='Enter name in English'
                                                        />
                                                    )}
                                                />
                                                {errors.name?.en && (
                                                    <p className='text-sm text-red-500'>
                                                        {errors.name.en.message}
                                                    </p>
                                                )}
                                            </div>
                                            <div className='space-y-2'>
                                                <Label>
                                                    Description (English)
                                                </Label>
                                                <Controller
                                                    control={control}
                                                    name='description.en'
                                                    render={({ field }) => (
                                                        <Textarea
                                                            {...field}
                                                            placeholder='Enter description in English'
                                                            className='min-h-[100px] resize-none'
                                                        />
                                                    )}
                                                />
                                            </div>
                                        </div>
                                    </TabsContent>
                                    <TabsContent value='my'>
                                        <div className='space-y-4'>
                                            <div className='space-y-2'>
                                                <Label>
                                                    Name (Myanmar)
                                                    <span className='text-red-500'>
                                                        *
                                                    </span>
                                                </Label>
                                                <Controller
                                                    control={control}
                                                    name='name.my'
                                                    render={({ field }) => (
                                                        <Input
                                                            {...field}
                                                            placeholder='Enter name in Myanmar'
                                                        />
                                                    )}
                                                />
                                                {errors.name?.my && (
                                                    <p className='text-sm text-red-500'>
                                                        {errors.name.my.message}
                                                    </p>
                                                )}
                                            </div>
                                            <div className='space-y-2'>
                                                <Label>
                                                    Description (Myanmar)
                                                </Label>
                                                <Controller
                                                    control={control}
                                                    name='description.my'
                                                    render={({ field }) => (
                                                        <Textarea
                                                            {...field}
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

                        <div className='mt-6 flex justify-end gap-2'>
                            <Button
                                type='button'
                                variant='outline'
                                onClick={() => {
                                    setOpenAddPrize(false);
                                    reset();
                                }}
                            >
                                Cancel
                            </Button>
                            <Button type='submit' disabled={isSubmitting}>
                                {isSubmitting ? "Adding..." : "Add Prize"}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
};
