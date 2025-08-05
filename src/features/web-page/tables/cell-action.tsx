"use client";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import pageService, { IPageRes } from "@/services/page.service";

import {
    IconEdit,
    IconDotsVertical,
    IconTrash,
    IconInfoCircle
} from "@tabler/icons-react";
import { CheckCircle2, Eye, XCircle } from "lucide-react";
import { useState } from "react";
import UpdatePageDialog from "../components/update-page-dialog";
import { AlertModal } from "@/components/modal/alert-modal";
import Link from "next/link";
import { TreeNode } from "@/components/ui/tree-select";
import ProtectedRole from "@/components/ProtectedRole";
import { PERMISSIONS } from "@/config/permissions";

interface CellActionProps {
    data: IPageRes;
    categories: TreeNode[];
    fetchWebPages: () => Promise<void>;
}

export const CellAction: React.FC<CellActionProps> = ({
    data,
    categories,
    fetchWebPages
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const onClose = () => setIsOpen(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isConfirmDelete, setIsConfirmDelete] = useState(false);
    const [isOpenConfirmToggle, setIsopenConfirmToggle] = useState(false);
    const onCloseConfirmToggle = () => setIsopenConfirmToggle(false);

    const handleToggle = async () => {
        setIsSubmitting(true);
        try {
            await pageService.togglePage(data.id);
            await fetchWebPages();
        } catch (error) {
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async () => {
        setIsSubmitting(true);
        try {
            await pageService.deletePage(data.id);
            await fetchWebPages();
        } catch (error) {
        } finally {
            setIsSubmitting(false);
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
                    <ProtectedRole id={PERMISSIONS.PageManagement.roles.detail}>
                        <Link href={`/page-management/${data.id}`}>
                            <DropdownMenuItem>
                                <IconInfoCircle className='mr-2 h-4 w-4' /> View
                                Detail
                            </DropdownMenuItem>
                        </Link>
                    </ProtectedRole>

                    {/* Show Page Item */}
                    <ProtectedRole
                        id={PERMISSIONS.PageManagement.roles.showPageItem}
                    >
                        <Link
                            href={`/page-item-management?webPageId=${data.id}`}
                        >
                            <DropdownMenuItem>
                                <Eye className='mr-2 h-4 w-4' />
                                Show Page Item
                            </DropdownMenuItem>
                        </Link>
                    </ProtectedRole>

                    {/* Update Page */}
                    <ProtectedRole id={PERMISSIONS.PageManagement.roles.update}>
                        <DropdownMenuItem onClick={() => setIsOpen(true)}>
                            <IconEdit className='mr-2 h-4 w-4' /> Update Page
                        </DropdownMenuItem>
                    </ProtectedRole>

                    {/* Toggle Page*/}
                    <DropdownMenuItem
                        onClick={() => setIsopenConfirmToggle(true)}
                    >
                        {data.isActive ? (
                            <ProtectedRole
                                id={
                                    PERMISSIONS.PageManagement.roles
                                        .inActivePage
                                }
                            >
                                <XCircle className='mr-2 h-4 w-4' />
                                Inactive Page
                            </ProtectedRole>
                        ) : (
                            <ProtectedRole
                                id={PERMISSIONS.PageManagement.roles.activePage}
                            >
                                <CheckCircle2 className='mr-2 h-4 w-4' />
                                Active Page
                            </ProtectedRole>
                        )}
                    </DropdownMenuItem>

                    {/* Delete Page */}
                    {!data.isDefaultPage && (
                        <ProtectedRole
                            id={PERMISSIONS.PageManagement.roles.delete}
                        >
                            <DropdownMenuItem
                                onClick={() => setIsConfirmDelete(true)}
                            >
                                <IconTrash className='mr-2 h-4 w-4' /> Delete
                            </DropdownMenuItem>
                        </ProtectedRole>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>

            <UpdatePageDialog
                open={isOpen}
                onClose={onClose}
                page={data}
                categories={categories}
                fetchWebPages={fetchWebPages}
            />

            <AlertModal
                isOpen={isOpenConfirmToggle}
                onClose={onCloseConfirmToggle}
                onConfirm={handleToggle}
                loading={isSubmitting}
                title={`${data.isActive ? "Hide" : "Show"} web page`}
                description={`Are you sure you want to ${data.isActive ? "hide" : "show"} this web page? This action cannot be undone.`}
            />

            <AlertModal
                isOpen={isConfirmDelete}
                onClose={() => setIsConfirmDelete(false)}
                onConfirm={handleDelete}
                loading={isSubmitting}
                title={`Delete web page`}
                description={`Are you sure you want to delete this web page? This action cannot be undone.`}
            />
        </>
    );
};
