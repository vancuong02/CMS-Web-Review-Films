"use client";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
    IconDotsVertical,
    IconInfoCircle,
    IconTrash,
    IconEdit
} from "@tabler/icons-react";

import Link from "next/link";
import { List, Trophy } from "lucide-react";
import { ILuckyDrawRes } from "@/types/lucky-draw.type";
import { useState } from "react";
import { AlertModal } from "@/components/modal/alert-modal";
import { toast } from "sonner";
import luckyDrawService from "@/services/lucky-draw.service";
import { useRouter } from "next/navigation";
import ProtectedRole from "@/components/ProtectedRole";
import { PERMISSIONS } from "@/config/permissions";

interface CellActionProps {
    data: ILuckyDrawRes;
    fetchLuckyDraws: () => Promise<void>;
}

export const CellAction: React.FC<CellActionProps> = ({
    data,
    fetchLuckyDraws
}) => {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [openConfirmDelete, setOpenConfirmDelete] = useState(false);

    const handleDeleteLuckyDraw = async () => {
        setIsSubmitting(true);
        try {
            await luckyDrawService.deteleLuckyDraw(data.id);
            toast.success("Lucky draw deleted successfully");
            await fetchLuckyDraws();
        } catch (error) {
            toast.error("Failed to delete lucky draw");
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

                    {/* List Pool */}
                    <ProtectedRole id={PERMISSIONS.LuckyDraw.roles.listPool}>
                        <Link
                            href={`/lucky-event-management/lucky-draw/list-pool/${data.id}`}
                        >
                            <DropdownMenuItem>
                                <List className='mr-2 h-4 w-4' /> List Pool
                            </DropdownMenuItem>
                        </Link>
                    </ProtectedRole>

                    {/* List Prize Tier */}
                    <ProtectedRole
                        id={PERMISSIONS.LuckyDraw.roles.listPrizeTier}
                    >
                        <Link
                            href={`/lucky-event-management/lucky-draw/list-prize-tier/${data.id}`}
                        >
                            <DropdownMenuItem>
                                <Trophy className='mr-2 h-4 w-4' /> List Prize
                                Tier
                            </DropdownMenuItem>
                        </Link>
                    </ProtectedRole>

                    {/* Detail */}
                    <ProtectedRole
                        id={PERMISSIONS.LuckyDraw.roles.detailLuckyDraw}
                    >
                        <DropdownMenuItem
                            onClick={() =>
                                router.push(
                                    `/lucky-event-management/lucky-draw/detail/${data.id}`
                                )
                            }
                        >
                            <IconInfoCircle className='mr-2 h-4 w-4' /> View
                            Details
                        </DropdownMenuItem>
                    </ProtectedRole>

                    {/* Update */}
                    <ProtectedRole
                        id={PERMISSIONS.LuckyDraw.roles.updateLuckyDraw}
                    >
                        <DropdownMenuItem
                            onClick={() =>
                                router.push(
                                    `/lucky-event-management/lucky-draw/update/${data.id}`
                                )
                            }
                        >
                            <IconEdit className='mr-2 h-4 w-4' /> Update
                        </DropdownMenuItem>
                    </ProtectedRole>

                    {/* Delete */}
                    <ProtectedRole
                        id={PERMISSIONS.LuckyDraw.roles.deleteLuckyDraw}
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
                title='Are you sure you want to delete this lucky draw?'
                description='This action cannot be undone. Please confirm if you want to proceed with the deletion.'
            />
        </>
    );
};
