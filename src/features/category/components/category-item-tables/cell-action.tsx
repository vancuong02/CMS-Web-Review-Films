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
import categoryService from "@/services/category.service";
import { IconDotsVertical } from "@tabler/icons-react";
import { useState } from "react";
import { toast } from "sonner";
import { FlatCategoryRow } from "@/utils/flattenCategoryData";
import { Film, TvMinimalPlay } from "lucide-react";
import Link from "next/link";

interface CellActionProps {
    data: FlatCategoryRow;
    fetchCategory: () => Promise<void>;
}

export function CellAction({ data, fetchCategory }: CellActionProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [openConfirm, setOpenConfirm] = useState(false);

    const handleDeleteCategory = async () => {
        setIsSubmitting(true);
        try {
            await categoryService.deleteCategory(data.id);
            toast.success("Category deleted successfully");
            await fetchCategory();
        } catch (error) {
            toast.error("Failed to delete category");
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
                    <Link href={`/category/movie/${data.id}`}>
                        <DropdownMenuItem>
                            <TvMinimalPlay className='mr-2 h-4 w-4' />
                            Add Movie
                        </DropdownMenuItem>
                    </Link>

                    <Link href={`/category/list-movie?categories=${data.id}`}>
                        <DropdownMenuItem>
                            <Film className='mr-2 h-4 w-4' />
                            View Movie List
                        </DropdownMenuItem>
                    </Link>
                </DropdownMenuContent>
            </DropdownMenu>

            <AlertModal
                isOpen={openConfirm}
                loading={isSubmitting}
                onConfirm={handleDeleteCategory}
                onClose={() => setOpenConfirm(false)}
                title='Are you sure you want to delete this category?'
                description='This action cannot be undone. Please confirm if you want to proceed with the deletion.'
            />
        </>
    );
}
