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

import commentService from "@/services/comment.service";
import { IComment } from "@/types/comments.type";

import {
    IconDotsVertical,
    IconInfoCircle,
    IconTrash
} from "@tabler/icons-react";
import { Ban, CheckCircle } from "lucide-react";

import { useState } from "react";
import { toast } from "sonner";
import DetailCommentDialog from "../components/DetailCommentDialog";
import ProtectedRole from "@/components/ProtectedRole";
import { PERMISSIONS } from "@/config/permissions";

interface CellActionProps {
    data: IComment;
    fetchComments: () => Promise<void>;
}

export const CellAction: React.FC<CellActionProps> = ({
    data,
    fetchComments
}) => {
    const [modalState, setModalState] = useState<{
        loading: boolean;
        type: "delete" | "toggle-block" | null;
    }>({
        loading: false,
        type: null
    });

    const [isOpenDetail, setIsOpenDetail] = useState(false);

    const onDeleteComment = async () => {
        setModalState((prev) => ({ ...prev, loading: true }));

        try {
            await commentService.deleteComment(data.id);
            await fetchComments();
            toast.success("Comment deleted successfully");
        } catch (error) {
            toast.error("Failed to delete comment");
        } finally {
            setModalState({ loading: false, type: null });
        }
    };

    const onToggleBlockComment = async () => {
        setModalState((prev) => ({ ...prev, loading: true }));
        try {
            await commentService.toggleComment(data.id, {
                isBlocked: !data.isBlocked
            });
            await fetchComments();
            toast.success(
                data.isBlocked
                    ? "Comment unblocked successfully"
                    : "Comment blocked successfully"
            );
        } catch (error: any) {
            toast.error(
                error?.response?.data?.message ||
                    "Failed to update comment status"
            );
        } finally {
            setModalState({ loading: false, type: null });
        }
    };

    const handleAction = (type: "delete" | "toggle-block") => {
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

                    {/* Detail */}
                    <ProtectedRole
                        id={PERMISSIONS.CommentManagement.roles.detail}
                    >
                        <DropdownMenuItem onClick={() => setIsOpenDetail(true)}>
                            <IconInfoCircle className='mr-2 h-4 w-4' /> Detail
                        </DropdownMenuItem>
                    </ProtectedRole>

                    {/* Toggle block/unblock comment */}
                    <DropdownMenuItem
                        onClick={() => handleAction("toggle-block")}
                        disabled={modalState.loading}
                    >
                        {data.isBlocked ? (
                            <ProtectedRole
                                id={PERMISSIONS.CommentManagement.roles.unBlock}
                            >
                                <CheckCircle className='mr-2 h-4 w-4' />
                                {modalState.loading &&
                                modalState.type === "toggle-block"
                                    ? "Unblocking..."
                                    : "Unblock"}
                            </ProtectedRole>
                        ) : (
                            <ProtectedRole
                                id={PERMISSIONS.CommentManagement.roles.block}
                            >
                                <Ban className='mr-2 h-4 w-4' />
                                {modalState.loading &&
                                modalState.type === "toggle-block"
                                    ? "Blocking..."
                                    : "Block"}
                            </ProtectedRole>
                        )}
                    </DropdownMenuItem>

                    {/* Delete comment */}
                    <ProtectedRole
                        id={PERMISSIONS.CommentManagement.roles.delete}
                    >
                        <DropdownMenuItem
                            onClick={() => handleAction("delete")}
                        >
                            <IconTrash className='mr-2 h-4 w-4' /> Delete
                        </DropdownMenuItem>
                    </ProtectedRole>
                </DropdownMenuContent>
            </DropdownMenu>

            {/* Toggle Block Alert Modal */}
            <AlertModal
                isOpen={modalState.type === "toggle-block"}
                onClose={onClose}
                onConfirm={onToggleBlockComment}
                loading={modalState.loading}
                title={data.isBlocked ? "Unblock Comment" : "Block Comment"}
                description={
                    data.isBlocked
                        ? `Are you sure you want to unblock this comment? It will become visible to all users again.`
                        : `Are you sure you want to block this comment? It will be hidden from all users and marked as blocked.`
                }
            />

            <DetailCommentDialog
                comment={data}
                isOpen={isOpenDetail}
                onClose={() => setIsOpenDetail(false)}
            />

            {/* Delete Alert Modal */}
            <AlertModal
                isOpen={modalState.type === "delete"}
                onClose={onClose}
                onConfirm={onDeleteComment}
                loading={modalState.loading}
                title='Delete Comment'
                description='Are you sure you want to delete this comment? This action cannot be undone.'
            />
        </>
    );
};
