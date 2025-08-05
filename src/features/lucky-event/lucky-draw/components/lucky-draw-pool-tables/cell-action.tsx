"use client";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { IconDotsVertical, IconTrash } from "@tabler/icons-react";

import Link from "next/link";
import { List } from "lucide-react";
import { useState } from "react";
import { AlertModal } from "@/components/modal/alert-modal";
import { toast } from "sonner";
import luckyDrawService from "@/services/lucky-draw.service";
import { IPoolLuckyDraw } from "@/types/lucky-draw.type";
import ProtectedRole from "@/components/ProtectedRole";
import { PERMISSIONS } from "@/config/permissions";

interface CellActionProps {
    data: IPoolLuckyDraw;
    fetchLuckyDrawPools: () => Promise<void>;
    periodId: string | number;
}

export const CellAction: React.FC<CellActionProps> = ({
    data,
    fetchLuckyDrawPools,
    periodId
}) => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [openConfirmDelete, setOpenConfirmDelete] = useState(false);

    const handleDeleteLuckyDraw = async () => {
        setIsSubmitting(true);
        try {
            await luckyDrawService.deletePoolLuckyDraw(data.id);
            toast.success("Lucky draw pool deleted successfully");
            await fetchLuckyDrawPools();
        } catch (error: any) {
            toast.error(error?.message || "Failed to delete lucky draw pool");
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
                    <ProtectedRole
                        id={PERMISSIONS.LuckyDraw.roles.listCodePool}
                    >
                        <Link
                            href={`/lucky-event-management/lucky-draw/list-pool/${periodId}/code/${data.id}`}
                        >
                            <DropdownMenuItem>
                                <List className='mr-2 h-4 w-4' /> List Code
                            </DropdownMenuItem>
                        </Link>
                    </ProtectedRole>

                    <ProtectedRole
                        id={PERMISSIONS.LuckyDraw.roles.deletePoolLuckyDraw}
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
                onConfirm={handleDeleteLuckyDraw}
                onClose={() => setOpenConfirmDelete(false)}
                title='Are you sure you want to delete this lucky draw pool?'
                description='This action cannot be undone. Please confirm if you want to proceed with the deletion.'
            />
        </>
    );
};
