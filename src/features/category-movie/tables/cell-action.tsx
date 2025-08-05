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
import movieService, { TMovie } from "@/services/movie.service";

import { IconDotsVertical, IconTrash } from "@tabler/icons-react";
import { useState } from "react";
import { toast } from "sonner";

interface CellActionProps {
    data: TMovie;
    fetchMovies: () => Promise<void>;
}

export const CellAction: React.FC<CellActionProps> = ({
    data,
    fetchMovies
}) => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [openConfirmDelete, setOpenConfirmDelete] = useState(false);

    const handleDeleteMovie = async () => {
        setIsSubmitting(true);
        try {
            await movieService.deteleMovie(data.id);
            toast.success("Movie deleted successfully");
            await fetchMovies();
        } catch (error) {
            toast.error("Failed to delete movie");
        } finally {
            setIsSubmitting(false);
            setOpenConfirmDelete(false);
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
                    <DropdownMenuItem
                        onClick={() => setOpenConfirmDelete(true)}
                    >
                        <IconTrash className='mr-2 h-4 w-4' /> Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <AlertModal
                isOpen={openConfirmDelete}
                loading={isSubmitting}
                onConfirm={handleDeleteMovie}
                onClose={() => setOpenConfirmDelete(false)}
                title='Are you sure you want to delete this movie?'
                description='This action cannot be undone. Please confirm if you want to proceed with the deletion.'
            />
        </>
    );
};
