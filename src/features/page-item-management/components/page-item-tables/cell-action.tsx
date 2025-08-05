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
import pageItemService from "@/services/page-item.service";
import { PageItem } from "@/types/page-item.type";

import { IconEdit, IconDotsVertical, IconTrash } from "@tabler/icons-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

interface CellActionProps {
    data: PageItem;
    fetchPageItems: () => Promise<void>;
}

export const CellAction: React.FC<CellActionProps> = ({
    data,
    fetchPageItems
}) => {
    const searchParams = useSearchParams();
    const webPageId = searchParams.get("webPageId");

    const [modalState, setModalState] = useState<{
        loading: boolean;
        type: "delete" | null;
    }>({
        loading: false,
        type: null
    });

    const onDeletePageItem = async () => {
        setModalState((prev) => ({ ...prev, loading: true }));
        try {
            await pageItemService.deletePageItem(data.id);
            await fetchPageItems();
            toast.success("Delete page item success");
        } catch (error) {
            toast.error("Delete page item failed");
        } finally {
            setModalState({ loading: false, type: null });
        }
    };

    const handleAction = (type: "delete") => {
        setModalState((prev) => ({ ...prev, type }));
    };

    const onClose = () => setModalState((prev) => ({ ...prev, type: null }));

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
                        id={PERMISSIONS.PageManagement.roles.updatePageItem}
                    >
                        <Link
                            href={`/page-item-management/update/${data.id}?webPageId=${webPageId}`}
                        >
                            <DropdownMenuItem>
                                <IconEdit className='mr-2 h-4 w-4' /> Update
                            </DropdownMenuItem>
                        </Link>
                    </ProtectedRole>

                    <ProtectedRole
                        id={PERMISSIONS.PageManagement.roles.deletePageItem}
                    >
                        <DropdownMenuItem
                            onClick={() => handleAction("delete")}
                        >
                            <IconTrash className='mr-2 h-4 w-4' /> Delete
                        </DropdownMenuItem>
                    </ProtectedRole>
                </DropdownMenuContent>
            </DropdownMenu>

            <AlertModal
                isOpen={modalState.type === "delete"}
                onClose={onClose}
                onConfirm={onDeletePageItem}
                loading={modalState.loading}
                title='Delete Page Item'
                description='Are you sure you want to delete this page item? This action cannot be undone.'
            />
        </>
    );
};
