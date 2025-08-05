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
import popupService from "@/services/popup.service";
import { IPopup } from "@/types/popup.type";
import {
    IconDotsVertical,
    IconEdit,
    IconInfoCircle,
    IconTrash
} from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

interface CellActionProps {
    data: IPopup;
    fetchPopups: () => Promise<void>;
}

export const CellAction: React.FC<CellActionProps> = ({
    data,
    fetchPopups
}) => {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [openConfirm, setOpenConfirm] = useState(false);

    const handleDeleteCategory = async () => {
        setIsSubmitting(true);
        try {
            await popupService.deletePopup(data.id);
            toast.success("Popup deleted successfully");
            await fetchPopups();
        } catch (error) {
            toast.error("Failed to delete popup");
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

                    {/* Detail */}
                    <ProtectedRole id={PERMISSIONS.Popups.roles.detail}>
                        <DropdownMenuItem
                            onClick={() =>
                                router.push(`/system/popups/detail/${data.id}`)
                            }
                        >
                            <IconInfoCircle className='mr-2 h-4 w-4' />
                            View
                        </DropdownMenuItem>
                    </ProtectedRole>

                    {/* Update */}
                    <ProtectedRole id={PERMISSIONS.Popups.roles.update}>
                        <DropdownMenuItem
                            onClick={() =>
                                router.push(`/system/popups/update/${data.id}`)
                            }
                        >
                            <IconEdit className='mr-2 h-4 w-4' />
                            Update
                        </DropdownMenuItem>
                    </ProtectedRole>

                    {/* Delete */}
                    <ProtectedRole id={PERMISSIONS.Popups.roles.delete}>
                        <DropdownMenuItem onClick={() => setOpenConfirm(true)}>
                            <IconTrash className='mr-2 h-4 w-4' />
                            Delete
                        </DropdownMenuItem>
                    </ProtectedRole>
                </DropdownMenuContent>
            </DropdownMenu>

            <AlertModal
                isOpen={openConfirm}
                loading={isSubmitting}
                onConfirm={handleDeleteCategory}
                onClose={() => setOpenConfirm(false)}
                title='Are you sure you want to delete this popup?'
                description='This action cannot be undone. Please confirm if you want to proceed with the deletion.'
            />
        </>
    );
};
