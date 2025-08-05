"use client";

import PageContainer from "@/components/layout/page-container";
import { buttonVariants } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { Separator } from "@/components/ui/separator";
import CardListingPage from "@/features/card/pages/list-card";
import { cn } from "@/lib/utils";
import { IconDownload, IconPlus, IconUpload } from "@tabler/icons-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import cardService from "@/services/card.service";
import ProtectedPage from "@/components/ProtectedPage";
import { PERMISSIONS } from "@/config/permissions";
import ProtectedRole from "@/components/ProtectedRole";

export default function CardComponent() {
    const [isOpen, setIsOpen] = useState(false);
    const [denominationId, setDenominationId] = useState<string>("");
    const [file, setFile] = useState<File | null>(null);
    const [denominationOptions, setDenominationOptions] = useState<any[]>([]);

    const fetchDenomination = async () => {
        try {
            const data = await cardService.getCards();
            const options = data.map((denomination) => ({
                label: denomination.name,
                value: denomination.id.toString()
            }));
            setDenominationOptions(options);
        } catch (error) {}
    };

    useEffect(() => {
        fetchDenomination();
    }, []);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!denominationId) {
            toast.error("Please select denomination first");
            e.target.value = "";
            return;
        }

        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
        }
    };

    const handleImport = async () => {
        if (!denominationId) {
            toast.error("Please select denomination");
            return;
        }

        if (!file) {
            toast.error("Please select a file");
            return;
        }

        try {
            const formData = new FormData();
            formData.append("file", file);

            await cardService.importFile(formData, denominationId);
            toast.success("Import file successfully");

            setIsOpen(false);
            setDenominationId("");
            setFile(null);
        } catch (error: any) {
            toast.error(error?.message || "Failed to import file");
        }
    };

    const handleDownloadTemplate = async () => {
        try {
            const response = await cardService.tempExportCard();
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", "card-import-template.xlsx");
            document.body.appendChild(link);
            link.click();
            link.parentNode?.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            toast.error("Failed to download template");
        }
    };

    return (
        <ProtectedPage pageData={PERMISSIONS.CardManagement}>
            <PageContainer scrollable={false}>
                <div className='flex flex-1 flex-col space-y-4'>
                    <div className='space-y-2'>
                        <div className='flex flex-col items-start justify-between gap-6 sm:flex-row sm:gap-0'>
                            <Heading
                                title='Cards'
                                description='Manage cards '
                            />
                            <div className='flex w-full flex-row gap-2 sm:w-auto'>
                                <Dialog open={isOpen} onOpenChange={setIsOpen}>
                                    <ProtectedRole
                                        id={
                                            PERMISSIONS.CardManagement.roles
                                                .downloadUnusedCard
                                        }
                                    >
                                        <div className='mb-3 flex items-center justify-center sm:mb-2 sm:justify-start'>
                                            <button
                                                onClick={handleDownloadTemplate}
                                                className={cn(
                                                    buttonVariants({
                                                        variant: "outline"
                                                    }),
                                                    "h-9 w-full min-w-0 flex-1 justify-center text-xs sm:w-auto"
                                                )}
                                            >
                                                <IconDownload className='mr-1 h-3 w-3 sm:mr-2 sm:h-4 sm:w-4' />
                                                <span className='hidden sm:inline'>
                                                    Download Template
                                                </span>
                                                <span className='sm:hidden'>
                                                    Template
                                                </span>
                                            </button>
                                        </div>
                                    </ProtectedRole>
                                    <div className='mb-3 flex items-center justify-center sm:mb-2 sm:justify-start'>
                                        <ProtectedRole
                                            id={
                                                PERMISSIONS.CardManagement.roles
                                                    .importUnusedCard
                                            }
                                        >
                                            <DialogTrigger asChild>
                                                <button
                                                    className={cn(
                                                        buttonVariants({
                                                            variant: "outline"
                                                        }),
                                                        "h-9 w-full min-w-0 flex-1 justify-center text-xs sm:w-auto"
                                                    )}
                                                >
                                                    <IconUpload className='mr-1 h-3 w-3 sm:mr-2 sm:h-4 sm:w-4' />
                                                    <span className='hidden sm:inline'>
                                                        Import File
                                                    </span>
                                                    <span className='sm:hidden'>
                                                        Import
                                                    </span>
                                                </button>
                                            </DialogTrigger>
                                        </ProtectedRole>
                                    </div>
                                    <DialogContent className='mx-auto w-[90vw] max-w-md sm:max-w-lg'>
                                        <DialogHeader>
                                            <DialogTitle>
                                                Import Cards
                                            </DialogTitle>
                                        </DialogHeader>
                                        <div className='space-y-6 py-4'>
                                            <div className='space-y-3'>
                                                <Label
                                                    htmlFor='denomination'
                                                    className='text-sm font-medium'
                                                >
                                                    Denomination
                                                </Label>
                                                <Select
                                                    value={denominationId}
                                                    onValueChange={
                                                        setDenominationId
                                                    }
                                                >
                                                    <SelectTrigger className='h-10'>
                                                        <SelectValue placeholder='Select denomination' />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {denominationOptions.map(
                                                            (option) => (
                                                                <SelectItem
                                                                    key={
                                                                        option.value
                                                                    }
                                                                    value={
                                                                        option.value
                                                                    }
                                                                >
                                                                    {
                                                                        option.label
                                                                    }
                                                                </SelectItem>
                                                            )
                                                        )}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div className='space-y-3'>
                                                <Label
                                                    htmlFor='file'
                                                    className='text-sm font-medium'
                                                >
                                                    File
                                                </Label>
                                                <Input
                                                    id='file'
                                                    type='file'
                                                    accept='.xlsx,.xls,.csv'
                                                    onChange={handleFileChange}
                                                    disabled={!denominationId}
                                                    className='h-10'
                                                />
                                            </div>
                                            <div className='flex flex-col justify-end gap-3 pt-4 sm:flex-row'>
                                                <button
                                                    className={cn(
                                                        buttonVariants({
                                                            variant: "outline"
                                                        }),
                                                        "h-10 w-full justify-center sm:w-auto"
                                                    )}
                                                    onClick={() =>
                                                        setIsOpen(false)
                                                    }
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    className={cn(
                                                        buttonVariants(),
                                                        "h-10 w-full justify-center sm:w-auto"
                                                    )}
                                                    onClick={handleImport}
                                                >
                                                    Import
                                                </button>
                                            </div>
                                        </div>
                                    </DialogContent>
                                    <ProtectedRole
                                        id={
                                            PERMISSIONS.CardManagement.roles
                                                .createUnusedCard
                                        }
                                    >
                                        <div className='mb-3 flex items-center justify-center sm:mb-2 sm:justify-start'>
                                            <Link
                                                href='/card/new'
                                                className={cn(
                                                    buttonVariants(),
                                                    "h-9 w-full min-w-0 flex-1 justify-center text-xs sm:w-auto"
                                                )}
                                            >
                                                <IconPlus className='mr-1 h-3 w-3 sm:mr-2 sm:h-4 sm:w-4' />
                                                <span className='hidden sm:inline'>
                                                    Add New
                                                </span>
                                                <span className='sm:hidden'>
                                                    Add
                                                </span>
                                            </Link>
                                        </div>
                                    </ProtectedRole>
                                </Dialog>
                            </div>
                        </div>
                        <Separator />
                    </div>

                    {/* List */}
                    <CardListingPage />
                </div>
            </PageContainer>
        </ProtectedPage>
    );
}
