"use client";

import {
    Dialog,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogContent,
    DialogDescription
} from "@/components/ui/dialog";
import Link from "next/link";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FileDown } from "lucide-react";

type IProps = {
    open: boolean;
    title: string;
    isConfigTmdb?: boolean;
    description: string;
    onClose: () => void;
};

export default function TMDBDialog({
    open,
    onClose,
    title,
    description,
    isConfigTmdb = false
}: IProps) {
    const [id, setId] = useState("");

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className='sm:max-w-md'>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>
                <div className='py-2'>
                    <Input
                        placeholder='Enter ID'
                        value={id}
                        onChange={(e) => setId(e.target.value)}
                    />
                </div>
                <DialogFooter>
                    <Link
                        onClick={onClose}
                        href={`/movie-management/${isConfigTmdb ? "config-tmdb" : "tmdb"}?id=${id}`}
                    >
                        <Button disabled={!id}>
                            <FileDown className='h-3 w-3' /> GET
                        </Button>
                    </Link>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
