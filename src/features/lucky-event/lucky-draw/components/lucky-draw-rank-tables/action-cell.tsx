"use client";

import { Button } from "@/components/ui/button";
import { Edit, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { AlertModal } from "@/components/modal/alert-modal";
import { useState } from "react";
import { toast } from "sonner";
import luckyDrawService from "@/services/lucky-draw.service";
import { IRankingLuckyDraw } from "@/types/lucky-draw.type";

interface ActionCellProps {
    data: IRankingLuckyDraw;
    fetchDataRanking: () => Promise<void>;
}

export const ActionCell: React.FC<ActionCellProps> = ({
    data,
    fetchDataRanking
}) => {
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const router = useRouter();

    const handleDelete = async () => {
        try {
            await luckyDrawService.deleteRankingLuckyDraw(data.id);
            toast.success("Ranking deleted successfully");
            await fetchDataRanking();
        } catch (error) {
            toast.error("Failed to delete ranking");
        } finally {
            setIsDeleteModalOpen(false);
        }
    };

    return (
        <>
            <div className='flex items-center gap-2'>
                <Button
                    variant='ghost'
                    size='icon'
                    onClick={() => {
                        const encodedData = encodeURIComponent(
                            JSON.stringify(data)
                        );
                        router.push(
                            `/lucky-event-management/lucky-draw/update-ranking/${data.id}?data=${encodedData}`
                        );
                    }}
                    title='Edit'
                >
                    <Edit className='h-4 w-4' />
                </Button>
                <Button
                    variant='ghost'
                    size='icon'
                    onClick={() => setIsDeleteModalOpen(true)}
                    title='Delete'
                >
                    <Trash2 className='h-4 w-4' />
                </Button>
            </div>

            <AlertModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDelete}
                loading={false}
                title='Delete Ranking'
                description='Are you sure you want to delete this ranking? This action cannot be undone.'
            />
        </>
    );
};
