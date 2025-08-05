"use client";

import { useEffect, useState } from "react";
import { Award, X } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import luckyDrawService from "@/services/lucky-draw.service";
import { ConfigCodeTable } from "./lucky-draw-pool-tables/config-code-table";
import { ICodePoolLuckyDraw } from "@/types/lucky-draw.type";
import { configCodeColumns } from "./lucky-draw-pool-tables/config-code-columns";

interface ConfigWinnerDialogProps {
    open: boolean;
    onClose: () => void;
    id: string | number;
}

export default function ConfigWinnerDialog({
    open,
    onClose,
    id
}: ConfigWinnerDialogProps) {
    const [codes, setCodes] = useState<ICodePoolLuckyDraw[]>([]);
    const [totalCodes, setTotalCodes] = useState(0);
    const [isLoadingCodes, setIsLoadingCodes] = useState(false);
    const [pageIndex, setPageIndex] = useState(1);
    const [pageSize, setPageSize] = useState(50);

    const handleCancel = () => {
        onClose();
    };

    const fetchCodes = async () => {
        try {
            const response = await luckyDrawService.getCodePoolLuckyDrawDetail({
                // luckyDrawId: Number(id),
                poolId: Number(id),
                pageIndex: pageIndex,
                pageSize: pageSize
            });

            setCodes(response.data);
            setTotalCodes(response.totalRecords);
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        if (open) {
            fetchCodes();
        }
    }, [pageIndex, pageSize, open]);

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className='max-h-[80vh] max-w-7xl'>
                <DialogHeader>
                    <DialogTitle className='flex items-center gap-2'>
                        <Award className='h-5 w-5 text-yellow-500' />
                        Lucky Draw Winners
                    </DialogTitle>
                    <DialogDescription>
                        Review the list of winners before saving
                    </DialogDescription>
                </DialogHeader>

                <div className='flex-1 space-y-4 overflow-hidden'>
                    {/* asdf */}
                    <ConfigCodeTable
                        data={codes}
                        totalItems={totalCodes}
                        isLoading={isLoadingCodes}
                        pageIndex={Number(pageIndex)}
                        pageSize={Number(pageSize)}
                        onReload={fetchCodes}
                        columns={configCodeColumns(
                            Number(pageIndex),
                            Number(pageSize)
                        )}
                    />
                </div>

                <DialogFooter className='gap-2'>
                    <Button variant='outline' onClick={handleCancel}>
                        {/* disabled={isSaving} */}
                        <X className='mr-2 h-4 w-4' />
                        Cancel
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
