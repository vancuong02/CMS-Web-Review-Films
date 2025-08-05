"use client";

import Image from "next/image";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import fileService from "@/services/file.service";
import { UseFormSetValue } from "react-hook-form";
import { ImageIcon, UploadIcon, X } from "lucide-react";

interface ImageUploadProps {
    value?: string;
    fieldName?: string;
    className?: string;
    description?: string;
    trigger?: Function;
    setValue: UseFormSetValue<any>;
}

export function ImageUpload({
    value,
    trigger,
    fieldName,
    setValue,
    className = "",
    description = "Upload an image"
}: ImageUploadProps) {
    const [isDragging, setIsDragging] = useState(false);

    const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback(
        (e: React.DragEvent<HTMLDivElement>) => {
            e.preventDefault();
            e.stopPropagation();
            setIsDragging(false);
            fieldName && setValue(fieldName, "");
        },
        [fieldName, setValue]
    );

    const handleDrop = useCallback(
        async (e: React.DragEvent<HTMLDivElement>) => {
            e.preventDefault();
            e.stopPropagation();
            setIsDragging(false);

            const files = e.dataTransfer.files;
            if (files && files.length > 0) {
                const file = files[0];
                if (file.type.startsWith("image/")) {
                    if (!file) return;
                    const formData = new FormData();
                    formData.append("file", file);
                    const res = await fileService.uploadFile(formData);
                    if (fieldName) {
                        setValue(fieldName, res.fileUrl);
                        trigger && trigger(fieldName);
                    }
                }
            }
        },
        [fieldName, setValue, trigger]
    );

    const handleChange = useCallback(
        async (e: React.ChangeEvent<HTMLInputElement>) => {
            if (e.target.files && e.target.files.length > 0) {
                const file = e.target.files[0];
                if (!file) return;
                const formData = new FormData();
                formData.append("file", file);
                const res = await fileService.uploadFile(formData);
                if (fieldName) {
                    setValue(fieldName, res.fileUrl);
                    trigger && trigger(fieldName);
                }
            }
        },
        [fieldName, setValue, trigger]
    );

    const handleRemove = useCallback(() => {
        fieldName && setValue(fieldName, "");
    }, [fieldName, setValue]);

    return (
        <div
            className={`relative rounded-lg ${value ? "border-none" : "border-2 border-dashed"} transition-all ${isDragging ? "border-primary bg-primary/5" : "border-gray-300"} ${className}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
        >
            {value ? (
                <div className='relative h-full w-full'>
                    <Image
                        src={value || "/placeholder.svg"}
                        alt='Uploaded image'
                        fill
                        className='rounded-lg object-cover'
                    />
                    <Button
                        size='icon'
                        type='button'
                        variant='destructive'
                        onClick={handleRemove}
                        className='absolute top-2 right-2 h-5 w-5'
                    >
                        <X className='h-4 w-4' />
                    </Button>
                </div>
            ) : (
                <div className='flex h-full w-full flex-col items-center justify-center p-4'>
                    <div className='flex flex-col items-center justify-center gap-2 text-center'>
                        <div className='bg-muted rounded-full p-2'>
                            <ImageIcon className='text-muted-foreground h-6 w-6' />
                        </div>
                        <div className='flex flex-col gap-1'>
                            <p className='text-sm font-medium'>{description}</p>
                            <p className='text-muted-foreground text-xs'>
                                Drag & drop or click to upload
                            </p>
                        </div>
                        <label
                            className='cursor-pointer'
                            htmlFor={`image-upload-${fieldName}`}
                        >
                            <div className='text-primary flex items-center gap-1 text-xs hover:underline'>
                                <UploadIcon className='h-3 w-3' />
                                <span>Select file</span>
                            </div>
                            <input
                                id={`image-upload-${fieldName}`}
                                type='file'
                                accept='image/*'
                                className='hidden'
                                onChange={handleChange}
                            />
                        </label>
                    </div>
                </div>
            )}
        </div>
    );
}
