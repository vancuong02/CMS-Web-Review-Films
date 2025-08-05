"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Award, Save, X } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import luckyDrawService, {
    IResultLuckyDraw
} from "@/services/lucky-draw.service";
import Image from "next/image";
import { Checkbox } from "@/components/ui/checkbox";

interface WinnerDialogProps {
    open: boolean;
    onClose: () => void;
    winners: IResultLuckyDraw[];
    uuid: string;
    onSuccess: () => void;
}

export default function WinnerDialog({
    open,
    onClose,
    winners,
    uuid,
    onSuccess
}: WinnerDialogProps) {
    const [isSaving, setIsSaving] = useState(false);
    const [smsChecked, setSmsChecked] = useState(true);
    const isWeekPool = winners[0]?.poolType === "WEEK";

    const handleSave = async () => {
        try {
            setIsSaving(true);
            const sms = isWeekPool ? 1 : smsChecked ? 1 : 0;
            await luckyDrawService.savePrizeLuckyDraw(uuid, sms);
            toast.success("Prizes saved successfully!");
            onSuccess();
            onClose();
        } catch (error: any) {
            toast.error(error.message || "Failed to save prizes!");
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        onClose();
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className='max-h-[80vh] max-w-4xl'>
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
                    <div className='text-muted-foreground flex items-center justify-between text-sm'>
                        <div>
                            Total winners:{" "}
                            <Badge variant='outline' className='ml-1'>
                                {winners.length}
                            </Badge>
                        </div>
                        {!isWeekPool && (
                            <div className='flex items-center gap-1'>
                                <Checkbox
                                    checked={smsChecked}
                                    onCheckedChange={(val) =>
                                        setSmsChecked(!!val)
                                    }
                                />
                                <span className='text-sm font-bold'>
                                    Send SMS
                                </span>
                            </div>
                        )}
                    </div>

                    <div className='grid max-h-[50vh] gap-3 overflow-y-auto pr-2'>
                        {winners.map((winner, index) => (
                            <Card
                                key={winner.id ?? `winner-${index}`}
                                className='p-4'
                            >
                                <CardContent className='p-0'>
                                    <div className='flex items-center justify-between'>
                                        <div className='flex items-center gap-4'>
                                            <div className='flex h-8 w-8 items-center justify-center rounded-full bg-yellow-100 font-semibold text-yellow-600'>
                                                {index + 1}
                                            </div>
                                            <div className='space-y-1'>
                                                <div className='inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 px-3 py-1 text-sm font-bold text-white shadow-md'>
                                                    <span>🎁</span>
                                                    <span>
                                                        {winner.prizeLevelName}{" "}
                                                        - Level:{" "}
                                                        {winner.prizeLevel}
                                                    </span>
                                                </div>
                                                <div className='font-medium'>
                                                    {winner.userName}
                                                </div>
                                                <div className='text-muted-foreground text-sm'>
                                                    {winner.userPhoneNumber}
                                                </div>
                                                <div className='text-muted-foreground text-sm'>
                                                    Code: {winner.code}
                                                </div>
                                            </div>
                                        </div>
                                        <div className='flex flex-col items-end gap-2'>
                                            <Badge
                                                variant='outline'
                                                className='border-green-200 text-green-600'
                                            >
                                                Winner
                                            </Badge>
                                            {winner.prizeIcon && (
                                                <div className='flex h-8 w-8 items-center justify-center rounded-full bg-gray-100'>
                                                    <Image
                                                        src={winner.prizeIcon}
                                                        alt='Prize'
                                                        className='h-6 w-6 object-contain'
                                                        onError={(e) => {
                                                            e.currentTarget.style.display =
                                                                "none";
                                                        }}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>

                <DialogFooter className='gap-2'>
                    <Button
                        variant='outline'
                        onClick={handleCancel}
                        disabled={isSaving}
                    >
                        <X className='mr-2 h-4 w-4' />
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSave}
                        disabled={isSaving}
                        className='bg-green-600 hover:bg-green-700'
                    >
                        <Save className='mr-2 h-4 w-4' />
                        {isSaving ? "Saving..." : "Save Prizes"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
