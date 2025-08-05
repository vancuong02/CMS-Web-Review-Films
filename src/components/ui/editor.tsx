"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import { Button } from "./button";
import {
    Bold,
    Italic,
    List,
    ListOrdered,
    Quote,
    Redo,
    Strikethrough,
    Undo,
    // Image as ImageIcon,
    AlignCenter,
    AlignLeft,
    AlignRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect } from "react";

interface EditorProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    size?: "sm" | "md" | "lg";
    className?: string;
    disabled?: boolean;
    toolbarOptions?: {
        bold?: boolean;
        italic?: boolean;
        strike?: boolean;
        bulletList?: boolean;
        orderedList?: boolean;
        blockquote?: boolean;
        undo?: boolean;
        redo?: boolean;
        image?: boolean;
        alignLeft?: boolean;
        alignCenter?: boolean;
        alignRight?: boolean;
    };
}

export function Editor({
    value,
    onChange,
    placeholder,
    size = "md",
    className,
    disabled,
    toolbarOptions = {
        bold: true,
        italic: true,
        // strike: true,
        // bulletList: true,
        // orderedList: true,
        // blockquote: true,
        undo: true,
        redo: true,
        image: false,
        alignLeft: true,
        alignCenter: true,
        alignRight: true
    }
}: EditorProps) {
    // const [isUploading, setIsUploading] = useState(false);

    const editor = useEditor({
        editable: !disabled,
        extensions: [
            StarterKit.configure({
                heading: false,
                code: false,
                codeBlock: false,
                horizontalRule: false,
                hardBreak: {
                    keepMarks: true,
                    HTMLAttributes: {
                        class: "my-break"
                    }
                },
                blockquote: false,
                bulletList: false,
                orderedList: false,
                strike: false
            }),
            TextAlign.configure({
                types: ["paragraph"]
            }),
            Placeholder.configure({
                placeholder: placeholder || "Enter content...",
                emptyEditorClass: "is-editor-empty"
            })
        ],
        content: value,
        onUpdate: ({ editor }) => {
            onChange(editor.getHTML());
        },
        editorProps: {
            attributes: {
                class: "prose prose-sm focus:outline-none max-w-none"
            }
        }
    });

    // Update editor content when value changes
    useEffect(() => {
        if (editor && value !== editor.getHTML()) {
            editor.commands.setContent(value);
        }
    }, [editor, value]);

    // const handleImageUpload = async (file: File) => {
    //     try {
    //         setIsUploading(true);
    //         const formData = new FormData();
    //         formData.append("file", file);
    //         const imageUrl = await uploadService.uploadSingle(formData);

    //         if (editor) {
    //             editor.commands.setContent(
    //                 editor.getHTML() +
    //                     `<img src="${imageUrl.url}" alt="Uploaded image" class="rounded-lg" />`
    //             );
    //         }

    //         toast.success("Tải ảnh lên thành công");
    //     } catch (error: any) {
    //         toast.error(error.message || "Lỗi khi tải ảnh lên");
    //     } finally {
    //         setIsUploading(false);
    //     }
    // };

    if (!editor) {
        return null;
    }

    return (
        <div
            className={cn("rounded-md border", className, {
                "text-sm": size === "sm",
                "text-base": size === "md",
                "text-lg": size === "lg"
            })}
            onClick={(e) => e.stopPropagation()}
        >
            {!disabled && (
                <div className='flex gap-1 border-b p-1'>
                    {toolbarOptions.bold && (
                        <Button
                            variant='ghost'
                            size='sm'
                            type='button'
                            onClick={(e) => {
                                e.stopPropagation();
                                editor.chain().focus().toggleBold().run();
                            }}
                            className={cn(
                                editor.isActive("bold") && "bg-muted"
                            )}
                        >
                            <Bold className='h-4 w-4' />
                        </Button>
                    )}
                    {toolbarOptions.italic && (
                        <Button
                            variant='ghost'
                            size='sm'
                            type='button'
                            onClick={(e) => {
                                e.stopPropagation();
                                editor.chain().focus().toggleItalic().run();
                            }}
                            className={cn(
                                editor.isActive("italic") && "bg-muted"
                            )}
                        >
                            <Italic className='h-4 w-4' />
                        </Button>
                    )}
                    {toolbarOptions.strike && (
                        <Button
                            variant='ghost'
                            size='sm'
                            type='button'
                            onClick={(e) => {
                                e.stopPropagation();
                                editor.chain().focus().toggleStrike().run();
                            }}
                            data-active={editor.isActive("strike")}
                        >
                            <Strikethrough className='h-4 w-4' />
                        </Button>
                    )}
                    {toolbarOptions.bulletList && (
                        <Button
                            variant='ghost'
                            size='sm'
                            type='button'
                            onClick={(e) => {
                                e.stopPropagation();
                                editor.chain().focus().toggleBulletList().run();
                            }}
                            className={cn(
                                editor.isActive("bulletList") && "bg-muted"
                            )}
                        >
                            <List className='h-4 w-4' />
                        </Button>
                    )}
                    {toolbarOptions.orderedList && (
                        <Button
                            variant='ghost'
                            size='sm'
                            type='button'
                            onClick={(e) => {
                                e.stopPropagation();
                                editor
                                    .chain()
                                    .focus()
                                    .toggleOrderedList()
                                    .run();
                            }}
                            className={cn(
                                editor.isActive("orderedList") && "bg-muted"
                            )}
                        >
                            <ListOrdered className='h-4 w-4' />
                        </Button>
                    )}
                    {toolbarOptions.blockquote && (
                        <Button
                            variant='ghost'
                            size='sm'
                            type='button'
                            onClick={(e) => {
                                e.stopPropagation();
                                editor.chain().focus().toggleBlockquote().run();
                            }}
                            className={cn(
                                editor.isActive("blockquote") && "bg-muted"
                            )}
                        >
                            <Quote className='h-4 w-4' />
                        </Button>
                    )}
                    {toolbarOptions.undo && (
                        <Button
                            variant='ghost'
                            size='sm'
                            type='button'
                            onClick={(e) => {
                                e.stopPropagation();
                                editor.chain().focus().undo().run();
                            }}
                            disabled={!editor.can().undo()}
                        >
                            <Undo className='h-4 w-4' />
                        </Button>
                    )}
                    {toolbarOptions.redo && (
                        <Button
                            variant='ghost'
                            size='sm'
                            type='button'
                            onClick={(e) => {
                                e.stopPropagation();
                                editor.chain().focus().redo().run();
                            }}
                            disabled={!editor.can().redo()}
                        >
                            <Redo className='h-4 w-4' />
                        </Button>
                    )}
                    {toolbarOptions.alignLeft && (
                        <Button
                            variant='ghost'
                            size='sm'
                            type='button'
                            onClick={(e) => {
                                e.stopPropagation();
                                editor
                                    .chain()
                                    .focus()
                                    .setTextAlign("left")
                                    .run();
                            }}
                            className={cn(
                                editor.isActive({ textAlign: "left" }) &&
                                    "bg-muted"
                            )}
                        >
                            <AlignLeft className='h-4 w-4' />
                        </Button>
                    )}
                    {toolbarOptions.alignCenter && (
                        <Button
                            variant='ghost'
                            size='sm'
                            type='button'
                            onClick={(e) => {
                                e.stopPropagation();
                                editor
                                    .chain()
                                    .focus()
                                    .setTextAlign("center")
                                    .run();
                            }}
                            className={cn(
                                editor.isActive({ textAlign: "center" }) &&
                                    "bg-muted"
                            )}
                        >
                            <AlignCenter className='h-4 w-4' />
                        </Button>
                    )}
                    {toolbarOptions.alignRight && (
                        <Button
                            variant='ghost'
                            size='sm'
                            type='button'
                            onClick={(e) => {
                                e.stopPropagation();
                                editor
                                    .chain()
                                    .focus()
                                    .setTextAlign("right")
                                    .run();
                            }}
                            className={cn(
                                editor.isActive({ textAlign: "right" }) &&
                                    "bg-muted"
                            )}
                        >
                            <AlignRight className='h-4 w-4' />
                        </Button>
                    )}
                    {/* Image
                    {toolbarOptions.image && (
                        <>
                            <input
                                type='file'
                                accept='image/*'
                                className='hidden'
                                id='editor-image-upload'
                                onClick={(e) => e.stopPropagation()}
                                onChange={(e) => {
                                    e.stopPropagation();
                                    const file = e.target.files?.[0];
                                    if (file) {
                                        handleImageUpload(file);
                                    }
                                    e.target.value = ""; // Reset input
                                }}
                            />
                            <Button
                                variant='ghost'
                                size='sm'
                                type='button'
                                onClick={(e) => {
                                    e.stopPropagation();
                                    document
                                        .getElementById("editor-image-upload")
                                        ?.click();
                                }}
                                disabled={isUploading}
                            >
                                <ImageIcon className='h-4 w-4' />
                            </Button>
                        </>
                    )}
                         */}
                </div>
            )}
            <EditorContent
                editor={editor}
                className={cn(
                    "[&_.is-editor-empty:first-child::before]:text-muted-foreground max-h-[500px] overflow-y-auto p-4 [&_.is-editor-empty:first-child::before]:pointer-events-none [&_.is-editor-empty:first-child::before]:float-left [&_.is-editor-empty:first-child::before]:h-0 [&_.is-editor-empty:first-child::before]:content-[attr(data-placeholder)]",
                    {
                        "p-2": size === "sm",
                        "p-4": size === "md",
                        "p-6": size === "lg"
                    }
                )}
            />
        </div>
    );
}
