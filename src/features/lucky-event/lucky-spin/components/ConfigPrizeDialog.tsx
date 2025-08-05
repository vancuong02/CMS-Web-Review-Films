import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage
} from "@/components/ui/form";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import fileService from "@/services/file.service";
import { Input } from "@/components/ui/input";
import { PRIZE_TYPE_OPTIONS } from "@/features/customers/components/customer-tabs/rewards-table/options";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    CardDenomination,
    PackageBonus,
    TLuckySpinPrize
} from "@/types/lucky-spin.type";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import luckySpinService from "@/services/lucky-spin.service";
import { toast } from "sonner";
import { AlertDialogHeader } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ImageIcon, Save, X } from "lucide-react";

const prizeSchema = z
    .object({
        type: z.string().min(1, "Type is required"),
        icon: z.string().optional(),
        randomWeight: z
            .number()
            .min(0, "Random weight must be greater than or equal to 0"),
        quantity: z.number().min(1, "Quantity is required"),
        packageCode: z.string().optional(),
        cardDenominationCode: z.string().optional(),
        spinCount: z.number().nullable().optional(),
        labels: z
            .array(
                z.object({
                    name: z.string().min(1, "Name is required"),
                    description: z.string().optional(),
                    languageCode: z.string().min(1, "Language code is required")
                })
            )
            .length(2, "Must provide translations for both languages")
    })
    .refine(
        (data) => {
            if (data.type === "PACKAGE") return !!data.packageCode;
            if (data.type === "CARD") return !!data.cardDenominationCode;
            if (data.type === "SPIN_ROLL")
                return typeof data.spinCount === "number" && data.spinCount > 0;
            return true;
        },
        {
            message: "Required fields missing for selected type",
            path: ["type"]
        }
    );

type PrizeFormValues = z.infer<typeof prizeSchema>;

type TPrizeProps = {
    data: TLuckySpinPrize | null;
    open: boolean;
    onClose: () => void;
    fetchPrizes: () => Promise<void>;
};

export default function ConfigPrizeDialog({
    open,
    onClose,
    data,
    fetchPrizes
}: TPrizeProps) {
    const form = useForm<PrizeFormValues>({
        resolver: zodResolver(prizeSchema),
        defaultValues: {
            icon: "",
            randomWeight: 1,
            quantity: 1,
            type: "",
            labels: [
                { name: "", description: "", languageCode: "en" },
                { name: "", description: "", languageCode: "my" }
            ]
        }
    });

    const { slug } = useParams();

    useEffect(() => {
        if (data) {
            form.reset({
                icon: data.icon || "",
                randomWeight: data.randomWeight || 0,
                quantity: data.prizeCurrentNumber || 0,
                type: data.type || "",
                ...(data.packageCode && { packageCode: data.packageCode }),
                ...(data.cardDenominationCode && {
                    cardDenominationCode: data.cardDenominationCode
                }),
                ...(data.spinCount !== undefined && {
                    spinCount: data.spinCount
                }),
                labels: data.labels || [
                    { name: "", description: "", languageCode: "en" },
                    { name: "", description: "", languageCode: "my" }
                ]
            });
        }
    }, [data, form]);

    useEffect(() => {
        if (open && !data) {
            form.reset({
                icon: "",
                randomWeight: 1,
                quantity: 1,
                type: "",
                labels: [
                    { name: "", description: "", languageCode: "en" },
                    { name: "", description: "", languageCode: "my" }
                ]
            });
        }
    }, [open, data, form]);

    const selectedType = form.watch("type");
    const [isUploading, setIsUploading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [packageBonusList, setPackageBonusList] = useState<PackageBonus[]>(
        []
    );
    const [cardDenominationList, setCardDenominationList] = useState<
        CardDenomination[]
    >([]);

    useEffect(() => {
        if (selectedType === "PACKAGE") {
            luckySpinService
                .getPackageBonus()
                .then((response) => setPackageBonusList(response))
                .catch((error) =>
                    // eslint-disable-next-line no-console
                    console.error("Error fetching package bonus:", error)
                );
        } else if (selectedType === "CARD") {
            luckySpinService
                .getCardDenomination()
                .then((response) => setCardDenominationList(response))
                .catch((error) =>
                    // eslint-disable-next-line no-console
                    console.error("Error fetching card denominations:", error)
                );
        }
    }, [selectedType]);

    const onCloseDialog = () => {
        onClose();
        form.reset();
    };

    const onSubmit = async (values: PrizeFormValues) => {
        setIsSubmitting(true);
        try {
            if (data) {
                await luckySpinService.updatePrize({
                    id: data.id,
                    randomWeight: values.randomWeight,
                    prizeQuantity: values.quantity,
                    labels: values.labels
                });
            } else {
                await luckySpinService.addPrize({
                    ...values,
                    id: Number(slug)
                });
            }
            await fetchPrizes();
            toast.success("Update prize successfully");
            onCloseDialog();
        } catch (error) {
            toast.error((error as any).message || "Error updating prize");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleUploadImage = async (
        file: File,
        onChange: (value: string) => void
    ) => {
        if (!file) return;

        try {
            setIsUploading(true);
            const formData = new FormData();
            formData.append("file", file);
            const res = await fileService.uploadFile(formData);
            onChange(res.fileUrl);
        } catch (error) {
            toast.error("Error uploading file");
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onCloseDialog}>
            <DialogContent className='max-h-[90vh] max-w-3xl overflow-y-auto'>
                <AlertDialogHeader>
                    <DialogTitle>
                        {data ? "Update" : "Add New"} Prize
                    </DialogTitle>
                    <DialogDescription>
                        Fill in the details for the prize. Click save when
                        you&apos;re done.
                    </DialogDescription>
                </AlertDialogHeader>
                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className='space-y-4'
                    >
                        <div className='grid grid-cols-2 gap-4'>
                            <FormField
                                control={form.control}
                                name='randomWeight'
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>
                                            Random Weight
                                            <span className='text-lg leading-0 text-red-500'>
                                                *
                                            </span>
                                        </FormLabel>
                                        <FormControl>
                                            <Input
                                                type='number'
                                                placeholder='Enter random weight'
                                                {...field}
                                                onChange={(e) =>
                                                    field.onChange(
                                                        Number(e.target.value)
                                                    )
                                                }
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name='quantity'
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>
                                            Quantity
                                            <span className='text-lg leading-0 text-red-500'>
                                                *
                                            </span>
                                        </FormLabel>
                                        <FormControl>
                                            <Input
                                                type='number'
                                                placeholder='Enter quantity'
                                                {...field}
                                                onChange={(e) =>
                                                    field.onChange(
                                                        Number(e.target.value)
                                                    )
                                                }
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name='type'
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        Type
                                        <span className='text-lg leading-0 text-red-500'>
                                            *
                                        </span>
                                    </FormLabel>
                                    <Select
                                        disabled={!!data}
                                        onValueChange={field.onChange}
                                        defaultValue={field.value}
                                    >
                                        <FormControl>
                                            <SelectTrigger className='w-full'>
                                                <SelectValue placeholder='Select prize type' />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {PRIZE_TYPE_OPTIONS.map(
                                                (option) => (
                                                    <SelectItem
                                                        key={option.value}
                                                        value={option.value}
                                                    >
                                                        {option.label}
                                                    </SelectItem>
                                                )
                                            )}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {selectedType === "PACKAGE" && (
                            <FormField
                                control={form.control}
                                name='packageCode'
                                render={({
                                    field: { value, onChange, ...field }
                                }) => (
                                    <FormItem>
                                        <FormLabel>
                                            Package Code
                                            <span className='text-lg leading-0 text-red-500'>
                                                *
                                            </span>
                                        </FormLabel>
                                        <Select
                                            disabled={!!data}
                                            value={value || undefined}
                                            onValueChange={onChange}
                                            {...field}
                                        >
                                            <FormControl>
                                                <SelectTrigger className='w-full'>
                                                    <SelectValue placeholder='Select package' />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {packageBonusList.map((pkg) => (
                                                    <SelectItem
                                                        key={pkg.id}
                                                        value={String(
                                                            pkg.packageCode
                                                        )}
                                                    >
                                                        {pkg.packageCode}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        )}

                        {selectedType === "CARD" && (
                            <FormField
                                control={form.control}
                                name='cardDenominationCode'
                                render={({
                                    field: { value, onChange, ...field }
                                }) => (
                                    <FormItem>
                                        <FormLabel>
                                            Card Denomination
                                            <span className='text-lg leading-0 text-red-500'>
                                                *
                                            </span>
                                        </FormLabel>
                                        <Select
                                            disabled={!!data}
                                            value={value || undefined}
                                            onValueChange={onChange}
                                            {...field}
                                        >
                                            <FormControl>
                                                <SelectTrigger className='w-full'>
                                                    <SelectValue placeholder='Select card denomination' />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {cardDenominationList.map(
                                                    (card) => (
                                                        <SelectItem
                                                            key={card.code}
                                                            value={card.code}
                                                        >
                                                            {card.name}
                                                        </SelectItem>
                                                    )
                                                )}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        )}

                        {selectedType === "SPIN_ROLL" && (
                            <FormField
                                control={form.control}
                                name='spinCount'
                                render={({
                                    field: { value, onChange, ...field }
                                }) => (
                                    <FormItem>
                                        <FormLabel>
                                            Spin Count
                                            <span className='text-lg leading-0 text-red-500'>
                                                *
                                            </span>
                                        </FormLabel>
                                        <FormControl>
                                            <Input
                                                disabled={!!data}
                                                type='number'
                                                placeholder='Enter spin count'
                                                value={value || ""}
                                                onChange={(e) =>
                                                    onChange(
                                                        Number(e.target.value)
                                                    )
                                                }
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        )}

                        <FormField
                            control={form.control}
                            name='icon'
                            render={({ field: { value, onChange } }) => (
                                <FormItem>
                                    <FormLabel>Icon</FormLabel>
                                    <FormControl>
                                        <div className='flex items-center gap-4'>
                                            <div className='group relative cursor-pointer'>
                                                <Avatar
                                                    className='h-20 w-20'
                                                    onClick={() => {
                                                        const input =
                                                            document.createElement(
                                                                "input"
                                                            );
                                                        input.type = "file";
                                                        input.accept =
                                                            "image/*";
                                                        input.onchange = async (
                                                            e
                                                        ) => {
                                                            const file = (
                                                                e.target as HTMLInputElement
                                                            ).files?.[0];
                                                            if (file) {
                                                                await handleUploadImage(
                                                                    file,
                                                                    onChange
                                                                );
                                                            }
                                                        };
                                                        input.click();
                                                    }}
                                                >
                                                    {isUploading ? (
                                                        <div className='flex h-full w-full items-center justify-center'>
                                                            <div className='h-5 w-5 animate-spin rounded-full border-b-2 border-gray-900'></div>
                                                        </div>
                                                    ) : (
                                                        <>
                                                            <AvatarImage
                                                                src={value}
                                                                alt='Icon'
                                                            />
                                                            <AvatarFallback>
                                                                <ImageIcon className='text-muted-foreground h-8 w-8' />
                                                            </AvatarFallback>
                                                        </>
                                                    )}
                                                </Avatar>
                                                <button
                                                    type='button'
                                                    className='bg-destructive text-destructive-foreground absolute -top-2 -right-2 h-4 w-4 rounded-full opacity-0 transition-opacity group-hover:opacity-100'
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        onChange("");
                                                    }}
                                                >
                                                    <X className='h-4 w-4' />
                                                </button>
                                            </div>
                                            <div className='text-muted-foreground text-sm'>
                                                <p>
                                                    Click on icon to{" "}
                                                    {value
                                                        ? "change"
                                                        : "upload"}{" "}
                                                    image
                                                </p>
                                            </div>
                                        </div>
                                    </FormControl>
                                </FormItem>
                            )}
                        />

                        <Tabs defaultValue='en' className='w-full'>
                            <TabsList className='mb-4'>
                                <TabsTrigger value='en'>English</TabsTrigger>
                                <TabsTrigger value='my'>Myanmar</TabsTrigger>
                            </TabsList>

                            <TabsContent value='en'>
                                <div className='space-y-4'>
                                    <FormField
                                        control={form.control}
                                        name='labels.0.name'
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    Name (English){" "}
                                                    <span className='text-lg leading-0 text-red-500'>
                                                        *
                                                    </span>
                                                </FormLabel>
                                                <FormControl>
                                                    <Input
                                                        placeholder='Enter name in English'
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name='labels.0.description'
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    Description (English)
                                                </FormLabel>
                                                <FormControl>
                                                    <Input
                                                        placeholder='Enter description in English'
                                                        {...field}
                                                    />
                                                </FormControl>
                                                {/* <FormMessage /> */}
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </TabsContent>

                            <TabsContent value='my'>
                                <div className='space-y-4'>
                                    <FormField
                                        control={form.control}
                                        name='labels.1.name'
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    Name (Myanmar)
                                                    <span className='text-lg leading-0 text-red-500'>
                                                        *
                                                    </span>
                                                </FormLabel>
                                                <FormControl>
                                                    <Input
                                                        placeholder='Enter name in Myanmar'
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name='labels.1.description'
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>
                                                    Description (Myanmar)
                                                </FormLabel>
                                                <FormControl>
                                                    <Input
                                                        placeholder='Enter description in Myanmar'
                                                        {...field}
                                                    />
                                                </FormControl>
                                                {/* <FormMessage /> */}
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </TabsContent>
                        </Tabs>

                        <DialogFooter>
                            <Button
                                type='button'
                                variant='outline'
                                onClick={onCloseDialog}
                            >
                                <X className='h-3 w-3' /> Cancel
                            </Button>
                            <Button type='submit' disabled={isSubmitting}>
                                <Save className='h-3 w-3' />{" "}
                                {isSubmitting ? "Saving..." : "Save"}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
