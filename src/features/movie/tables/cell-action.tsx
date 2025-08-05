"use client";
import { AlertModal } from "@/components/modal/alert-modal";
import ProtectedRole from "@/components/ProtectedRole";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { PERMISSIONS } from "@/config/permissions";
import movieService, { TMovie } from "@/services/movie.service";

import {
    IconEdit,
    IconDotsVertical,
    IconTrash,
    IconInfoCircle
} from "@tabler/icons-react";
import { BadgeCheck, EyeOff, List } from "lucide-react";
import Link from "next/link";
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
    const [openConfirmApproval, setOpenConfirmApproval] = useState(false);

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

    const handleApprovalMovie = async () => {
        setIsSubmitting(true);
        try {
            const params = {
                ids: data.id,
                status:
                    data.status === "unPublished" ? "published" : "unPublished"
            };
            await movieService.approvalMovie(params);
            toast.success("Movie approved successfully");
            await fetchMovies();
        } catch (error) {
            toast.error("Failed to approval movie");
        } finally {
            setIsSubmitting(false);
            setOpenConfirmApproval(false);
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

                    {/* Detail */}
                    <ProtectedRole
                        id={PERMISSIONS.MovieManagement.roles.detail}
                    >
                        <Link href={`/movie-management/${data.id}`}>
                            <DropdownMenuItem>
                                <IconInfoCircle className='mr-2 h-4 w-4' />{" "}
                                Detail
                            </DropdownMenuItem>
                        </Link>
                    </ProtectedRole>

                    {/* Episode */}
                    <ProtectedRole
                        id={PERMISSIONS.MovieManagement.roles.episode}
                    >
                        <Link href={`/movie-management/episode/${data.id}`}>
                            <DropdownMenuItem>
                                <List className='mr-2 h-4 w-4' /> Episode
                            </DropdownMenuItem>
                        </Link>
                    </ProtectedRole>

                    {/* Toggle Movie */}
                    <DropdownMenuItem
                        onClick={() => setOpenConfirmApproval(true)}
                    >
                        {data.status === "unPublished" ? (
                            <ProtectedRole
                                id={PERMISSIONS.MovieManagement.roles.approval}
                            >
                                <BadgeCheck className='mr-2 h-4 w-4' /> Approval
                            </ProtectedRole>
                        ) : (
                            <ProtectedRole
                                id={PERMISSIONS.MovieManagement.roles.unPublic}
                            >
                                <EyeOff className='mr-2 h-4 w-4' /> Unpublic
                            </ProtectedRole>
                        )}
                    </DropdownMenuItem>

                    {/* Update */}
                    <ProtectedRole
                        id={PERMISSIONS.MovieManagement.roles.update}
                    >
                        <Link href={`/movie-management/update/${data.id}`}>
                            <DropdownMenuItem>
                                <IconEdit className='mr-2 h-4 w-4' /> Update
                            </DropdownMenuItem>
                        </Link>
                    </ProtectedRole>

                    {/* Delete */}
                    <ProtectedRole
                        id={PERMISSIONS.MovieManagement.roles.delete}
                    >
                        <DropdownMenuItem
                            onClick={() => setOpenConfirmDelete(true)}
                        >
                            <IconTrash className='mr-2 h-4 w-4' /> Delete
                        </DropdownMenuItem>
                    </ProtectedRole>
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

            <AlertModal
                loading={isSubmitting}
                isOpen={openConfirmApproval}
                onConfirm={handleApprovalMovie}
                onClose={() => setOpenConfirmApproval(false)}
                title='Are you sure you want to approval this movie?'
                description='The movie will be published and visible to users after approval.'
            />
        </>
    );
};
