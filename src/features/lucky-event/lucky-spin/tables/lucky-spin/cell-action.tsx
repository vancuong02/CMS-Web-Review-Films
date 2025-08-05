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

import {
    IconDotsVertical,
    IconEdit,
    IconInfoCircle
} from "@tabler/icons-react";
import { useState } from "react";
import { toast } from "sonner";
import Link from "next/link";
import { ILuckySpinList } from "@/types/lucky-spin.type";
import luckySpinService from "@/services/lucky-spin.service";
import { CheckCircle2, XCircle } from "lucide-react";
import ProtectedRole from "@/components/ProtectedRole";
import { PERMISSIONS } from "@/config/permissions";

interface CellActionProps {
    data: ILuckySpinList;
    fetchData: () => Promise<void>;
}

export const CellAction: React.FC<CellActionProps> = ({ data, fetchData }) => {
    const [openConfirm, setOpenConfirm] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleToggleStatus = async () => {
        setIsSubmitting(true);
        try {
            await luckySpinService.toggleLuckySpin(data.id, {
                status: data.status === 1 ? 0 : 1
            });
            await fetchData();
            toast.success("Lucky Spin updated status successfully");
        } catch (error) {
            toast.error(
                (error as any).message || "Failed to update lucky spin"
            );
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
                    <ProtectedRole
                        id={PERMISSIONS.LuckySpin.roles.detailLuckySpin}
                    >
                        <Link
                            passHref
                            className='cursor-pointer'
                            href={`/lucky-event-management/lucky-spin/${data.id}`}
                        >
                            <DropdownMenuItem>
                                <IconInfoCircle className='mr-2 h-4 w-4' />{" "}
                                Detail
                            </DropdownMenuItem>
                        </Link>
                    </ProtectedRole>

                    {/* Update */}
                    <ProtectedRole
                        id={PERMISSIONS.LuckySpin.roles.updateLuckySpin}
                    >
                        <Link
                            passHref
                            className='cursor-pointer'
                            href={`/lucky-event-management/lucky-spin/${data.id}/update`}
                        >
                            <DropdownMenuItem>
                                <IconEdit className='mr-2 h-4 w-4' /> Update
                            </DropdownMenuItem>
                        </Link>
                    </ProtectedRole>

                    {/* Toggle Status */}
                    <DropdownMenuItem onClick={() => setOpenConfirm(true)}>
                        {data.status ? (
                            <ProtectedRole
                                id={
                                    PERMISSIONS.LuckySpin.roles
                                        .inActiveLuckySpin
                                }
                            >
                                <XCircle className='mr-2 h-4 w-4' />
                                Inactive
                            </ProtectedRole>
                        ) : (
                            <ProtectedRole
                                id={PERMISSIONS.LuckySpin.roles.activeLuckySpin}
                            >
                                <CheckCircle2 className='mr-2 h-4 w-4' />
                                Active
                            </ProtectedRole>
                        )}
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <AlertModal
                isOpen={openConfirm}
                loading={isSubmitting}
                onConfirm={handleToggleStatus}
                onClose={() => setOpenConfirm(false)}
                title={`Are you sure you want to ${data.status ? "inactive" : "active"} this lucky spin?`}
                description='This action cannot be undone. Please confirm if you want to proceed with the deletion.'
            />
        </>
    );
};
