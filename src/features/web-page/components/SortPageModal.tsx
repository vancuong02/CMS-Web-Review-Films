"use client";

import { useEffect, useRef, useState } from "react";
import pageService, { IPageRes } from "@/services/page.service";
import {
    DndContext,
    closestCenter,
    PointerSensor,
    useSensor,
    useSensors
} from "@dnd-kit/core";
import {
    arrayMove,
    SortableContext,
    verticalListSortingStrategy,
    useSortable
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";

import {
    CheckCircle2,
    GripVertical,
    ListOrdered,
    Save,
    X,
    XCircle
} from "lucide-react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type PropsSortablePageRow = {
    index: number;
    page: IPageRes;
};

function SortablePageRow({ index, page }: PropsSortablePageRow) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id: page.id });

    return (
        <TableRow
            ref={setNodeRef}
            {...attributes}
            {...listeners}
            style={{
                transform: CSS.Transform.toString(transform),
                transition,
                background: isDragging ? "#e0e7ff" : undefined
            }}
            className={isDragging ? "cursor-move opacity-60" : "cursor-move"}
        >
            <TableCell className='w-fit'>
                <GripVertical className='h-4 w-4 text-gray-400' />
            </TableCell>
            <TableCell className='w-20'>
                <div className='mx-auto flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-medium text-blue-600'>
                    {index + 1}
                </div>
            </TableCell>

            <TableCell className='text-muted-foreground text-xs'>
                {page.webPageTranslation.find((item) => item.langCode === "en")
                    ?.name || "-"}
            </TableCell>

            <TableCell className='text-muted-foreground text-xs'>
                {page.slug}
            </TableCell>

            <TableCell className='text-muted-foreground text-center'>
                {page.order}
            </TableCell>
            <TableCell className='text-center'>
                <Badge
                    variant={page.isActive === 1 ? "success" : "destructive"}
                    className={cn(
                        page.isActive === 1
                            ? "bg-green-500 text-white"
                            : "bg-red-500 text-white"
                    )}
                >
                    {page.isActive === 1 ? <CheckCircle2 /> : <XCircle />}
                    {page.isActive === 1 ? "ACTIVE" : "INACTIVE"}
                </Badge>
            </TableCell>
        </TableRow>
    );
}

type TPropsSortPageModal = {
    isOpen: boolean;
    onClose: () => void;
    webPages: IPageRes[];
    isLoading: boolean;
    fetchWebPages: () => Promise<void>;
};

export default function SortPageModal({
    isOpen,
    onClose,
    fetchWebPages,
    isLoading,
    webPages
}: TPropsSortPageModal) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [webPagesSort, setWebPagesSort] = useState<IPageRes[]>(webPages);

    const initialOrderRef = useRef<number[]>([]);
    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
    );

    useEffect(() => {
        initialOrderRef.current = webPagesSort.map((p: IPageRes) => p.id);
    }, [webPagesSort]);

    const handleDragEnd = (event: any) => {
        const { active, over } = event;
        if (active.id !== over.id) {
            const oldIndex = webPagesSort.findIndex((p) => p.id === active.id);
            const newIndex = webPagesSort.findIndex((p) => p.id === over.id);

            // Hoán đổi giá trị order
            const updatedPages = [...webPagesSort];
            const tempOrder = updatedPages[oldIndex].order;
            updatedPages[oldIndex].order = updatedPages[newIndex].order;
            updatedPages[newIndex].order = tempOrder;

            // Cập nhật danh sách với thứ tự mới
            const newPages = arrayMove(updatedPages, oldIndex, newIndex);
            setWebPagesSort(newPages);
        }
    };

    const onSaveOrder = async () => {
        setIsSubmitting(true);
        try {
            const updatedPages = webPagesSort.map((page) => ({
                id: page.id,
                order: page.order
            }));
            await pageService.updatePageOrder(updatedPages);
            await fetchWebPages();
            onClose();
            toast.success("Update order successfully");
        } catch (error) {
        } finally {
            setIsSubmitting(false);
        }
    };

    const isOrderChanged =
        webPagesSort.length === initialOrderRef.current.length &&
        webPagesSort.some((p, idx) => p.id !== initialOrderRef.current[idx]);

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogTitle></DialogTitle>
            <DialogContent className='min-w-3xl'>
                <div>
                    <p className='flex items-center gap-2 text-lg font-semibold'>
                        <ListOrdered className='h-5 w-5' />
                        Sort Web Pages
                    </p>
                    <p className='text-muted-foreground text-sm'>
                        Drag and drop rows to change the display order of web
                        pages
                    </p>
                </div>
                <div className='relative overflow-hidden rounded'>
                    <div>
                        <DndContext
                            sensors={sensors}
                            collisionDetection={closestCenter}
                            onDragEnd={handleDragEnd}
                        >
                            <SortableContext
                                items={webPagesSort.map((p) => p.id)}
                                strategy={verticalListSortingStrategy}
                            >
                                <div
                                    style={{
                                        maxHeight: "calc(100vh - 240px)",
                                        overflowY: "auto"
                                    }}
                                >
                                    <Table className=''>
                                        <TableHeader className='bg-muted'>
                                            <TableRow>
                                                <TableHead className='w-6'></TableHead>
                                                <TableHead className='w-14 text-center'>
                                                    No
                                                </TableHead>
                                                <TableHead>Name</TableHead>
                                                <TableHead>Slug</TableHead>
                                                <TableHead className='text-center'>
                                                    Order
                                                </TableHead>
                                                <TableHead className='text-center'>
                                                    Status
                                                </TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {webPagesSort.map((page, index) => (
                                                <SortablePageRow
                                                    page={page}
                                                    index={index}
                                                    key={page.id}
                                                />
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            </SortableContext>
                        </DndContext>
                        {isLoading && (
                            <div className='py-8 text-center'>Loading...</div>
                        )}
                        <div className='border-t pt-6'>
                            <div className='flex justify-end gap-2'>
                                <Button
                                    variant='outline'
                                    onClick={onClose}
                                    disabled={isSubmitting}
                                >
                                    <X className='mr-2 h-4 w-4' />
                                    Cancel
                                </Button>
                                <Button
                                    onClick={onSaveOrder}
                                    disabled={isSubmitting || !isOrderChanged}
                                >
                                    <Save className='mr-2 h-4 w-4' />
                                    {isSubmitting ? "Saving..." : "Save"}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
