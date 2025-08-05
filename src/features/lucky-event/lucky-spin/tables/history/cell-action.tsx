"use client";
import { AlertModal } from "@/components/modal/alert-modal";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import bannerService from "@/services/banner.service";

import { IconEdit, IconDotsVertical, IconTrash } from "@tabler/icons-react";
import { useState } from "react";
import { toast } from "sonner";
import Link from "next/link";
import { ILuckySpinHistory } from "@/types/lucky-spin.type";

interface CellActionProps {
    data: ILuckySpinHistory;
    fetchData: () => Promise<void>;
}

export const CellAction: React.FC<CellActionProps> = ({ data, fetchData }) => {
    const [openConfirm, setOpenConfirm] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleDeleteBanner = async () => {
        setIsSubmitting(true);
        try {
            toast.success("Banner deleted successfully");
            await bannerService.deleteBanner(data.id);
            await fetchData();
        } catch (error) {
            toast.error("Failed to delete banner");
        } finally {
            setIsSubmitting(false);
            setOpenConfirm(false);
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

                    {/* Update */}
                    <Link href={`/system/banners/update/${data.id}`}>
                        <DropdownMenuItem>
                            <IconEdit className='mr-2 h-4 w-4' /> Update
                        </DropdownMenuItem>
                    </Link>

                    {/* Delete */}
                    <DropdownMenuItem onClick={() => setOpenConfirm(true)}>
                        <IconTrash className='mr-2 h-4 w-4' /> Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <AlertModal
                isOpen={openConfirm}
                loading={isSubmitting}
                onConfirm={handleDeleteBanner}
                onClose={() => setOpenConfirm(false)}
                title='Are you sure you want to delete this banner?'
                description='This action cannot be undone. Please confirm if you want to proceed with the deletion.'
            />
        </>
    );
};
