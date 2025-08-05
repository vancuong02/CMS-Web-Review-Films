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
import dynamicService from "@/services/dynamic.service";
import { IDynamic } from "@/types/dynamic.type";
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
    data: IDynamic;
    fetchDynamic: () => Promise<void>;
}

export const CellAction: React.FC<CellActionProps> = ({
    data,
    fetchDynamic
}) => {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [openConfirm, setOpenConfirm] = useState(false);

    const handleDeleteDynamic = async () => {
        setIsSubmitting(true);
        try {
            await dynamicService.deleteDynamic(data.id);
            toast.success("Dynamic deleted successfully");
            await fetchDynamic();
        } catch (error) {
            toast.error("Failed to delete dynamic");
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
                    {/* detail */}
                    <DropdownMenuItem
                        onClick={() =>
                            router.push(`/dynamic/detail/${data.id}`)
                        }
                    >
                        <IconInfoCircle className='mr-2 h-4 w-4' /> View Details
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onClick={() =>
                            router.push(`/dynamic/update/${data.id}`)
                        }
                    >
                        <IconEdit className='mr-2 h-4 w-4' /> Update
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setOpenConfirm(true)}>
                        <IconTrash className='mr-2 h-4 w-4' /> Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <AlertModal
                isOpen={openConfirm}
                loading={isSubmitting}
                onConfirm={handleDeleteDynamic}
                onClose={() => setOpenConfirm(false)}
                title='Are you sure you want to delete this dynamic?'
                description='This action cannot be undone. Please confirm if you want to proceed with the deletion.'
            />
        </>
    );
};
