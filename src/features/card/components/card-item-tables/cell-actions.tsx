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
import cardService from "@/services/card.service";
import { ICardRes } from "@/types/card.type";
import { IconDotsVertical, IconEdit, IconTrash } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

interface CellActionProps {
    data: ICardRes;
    fetchCards: () => Promise<void>;
}

export const CellAction: React.FC<CellActionProps> = ({ data, fetchCards }) => {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [openConfirm, setOpenConfirm] = useState(false);

    const handleDeleteCard = async () => {
        setIsSubmitting(true);
        try {
            await cardService.deleteCard(data.id);
            toast.success("Card deleted successfully");
            await fetchCards();
        } catch (error) {
            toast.error("Failed to delete card");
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
                    <ProtectedRole
                        id={PERMISSIONS.CardManagement.roles.updateUnusedCard}
                    >
                        {data.status !== 3 && (
                            <DropdownMenuItem
                                onClick={() =>
                                    router.push(`/card/update/${data.id}`)
                                }
                            >
                                <IconEdit className='mr-2 h-4 w-4' /> Update
                            </DropdownMenuItem>
                        )}
                    </ProtectedRole>

                    <ProtectedRole
                        id={PERMISSIONS.CardManagement.roles.deleteUnusedCard}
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
                onConfirm={handleDeleteCard}
                onClose={() => setOpenConfirm(false)}
                title='Are you sure you want to delete this card?'
                description='This action cannot be undone. Please confirm if you want to proceed with the deletion.'
            />
        </>
    );
};
