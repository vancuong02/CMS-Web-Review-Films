"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import { GripVertical, Save, X, ListOrdered } from "lucide-react";
import { PageItem } from "@/types/page-item.type";
import pageItemService from "@/services/page-item.service";
import { toast } from "sonner";
import { ITEM_TYPE_OPTIONS, STYLE_OPTIONS } from "./page-item-tables/options";
import { useSearchParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";

interface SortModalProps {
    isOpen: boolean;
    onClose: () => void;
    webPageId: number;
    onSuccess: () => void;
}

interface DraggableItem extends PageItem {
    tempOrder: number;
}

function SkeletonPage() {
    return (
        <div className='p-6'>
            <table className='w-full'>
                <thead className='sticky top-0 border-b'>
                    <tr className='text-left text-sm font-medium text-gray-500'>
                        <th className='w-12 pr-2 pb-3 pl-4'></th>
                        <th className='w-16 px-2 pb-3'>No</th>
                        <th className='px-2 pb-3'>Name</th>
                        <th className='px-2 pb-3'>Item Type</th>
                        <th className='px-2 pb-3'>Style</th>
                        <th className='px-2 pb-3'>Web Page</th>
                        <th className='w-20 px-2 pb-3'>Order</th>
                        <th className='w-20 px-2 pb-3'>Limit</th>
                        <th className='w-20 px-2 pb-3'>Status</th>
                    </tr>
                </thead>
                <tbody>
                    {Array.from({ length: 10 }).map((_, index) => (
                        <tr key={index} className='border-b'>
                            <td className='py-3 pr-2 pl-4'>
                                <Skeleton className='h-4 w-4' />
                            </td>
                            <td className='px-2 py-3'>
                                <Skeleton className='h-6 w-6 rounded-full' />
                            </td>
                            <td className='px-2 py-3'>
                                <Skeleton className='h-5 w-32' />
                            </td>
                            <td className='px-2 py-3'>
                                <Skeleton className='h-5 w-20 rounded-full' />
                            </td>
                            <td className='px-2 py-3'>
                                <Skeleton className='h-5 w-20 rounded-full' />
                            </td>
                            <td className='px-2 py-3'>
                                <Skeleton className='h-5 w-24' />
                            </td>
                            <td className='px-2 py-3'>
                                <Skeleton className='h-5 w-8' />
                            </td>
                            <td className='px-2 py-3'>
                                <Skeleton className='h-5 w-8' />
                            </td>
                            <td className='px-2 py-3'>
                                <Skeleton className='h-5 w-16 rounded-full' />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export function SortModal({ isOpen, onClose, onSuccess }: SortModalProps) {
    const [items, setItems] = useState<DraggableItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [draggedItem, setDraggedItem] = useState<DraggableItem | null>(null);

    const searchParams = useSearchParams();
    const webPageId = searchParams.get("webPageId");

    const fetchItems = useCallback(async () => {
        try {
            setIsLoading(true);
            const data = await pageItemService.getPageItems({
                webPageId: Number(webPageId),
                languageCode: "en",
                pageSize: 1000,
                pageIndex: 0
            });
            const itemsWithTempOrder = data.data.map((item, index) => ({
                ...item,
                tempOrder: index + 1
            }));
            setItems(itemsWithTempOrder);
        } catch (error) {
            toast.error("Unable to load list of items");
        } finally {
            setIsLoading(false);
        }
    }, [webPageId]);

    useEffect(() => {
        if (webPageId) {
            fetchItems();
        }
    }, [webPageId, fetchItems]);

    const handleDragStart = (e: React.DragEvent, item: DraggableItem) => {
        setDraggedItem(item);
        e.dataTransfer.effectAllowed = "move";
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
    };

    const handleDrop = (e: React.DragEvent, targetItem: DraggableItem) => {
        e.preventDefault();
        if (!draggedItem || draggedItem.id === targetItem.id) return;

        const draggedIndex = items.findIndex(
            (item) => item.id === draggedItem.id
        );
        const targetIndex = items.findIndex(
            (item) => item.id === targetItem.id
        );

        const newItems = [...items];
        const [movedItem] = newItems.splice(draggedIndex, 1);
        newItems.splice(targetIndex, 0, movedItem);

        // Update tempOrder for all items
        const updatedItems = newItems.map((item, index) => ({
            ...item,
            tempOrder: index + 1
        }));

        setItems(updatedItems);
        setDraggedItem(null);
    };

    const handleSave = async () => {
        try {
            setIsSaving(true);
            const orderData = items.map((item) => ({
                id: item.id,
                order: item.tempOrder
            }));

            await pageItemService.orderPageItems(orderData);
            toast.success("Order successfully!");
            onSuccess();
            onClose();
        } catch (error) {
            toast.error("Error when ordering items");
        } finally {
            setIsSaving(false);
        }
    };

    const getItemName = (item: PageItem) => {
        const translation =
            item.webPagesItemTranslation?.find((t) => t.langCode === "en") ||
            item.webPagesItemTranslation?.[0];
        return translation?.name || item.name || `Item #${item.id}`;
    };

    const getItemType = (item: PageItem) => {
        const itemType = item.itemType || item.webPageItem?.itemType;
        const option = ITEM_TYPE_OPTIONS.find((opt) => opt.value === itemType);
        return option ? option.label : itemType;
    };

    const getStyleId = (item: PageItem) => {
        const styleId = item.styleId || item.webPageItem?.styleId;
        const option = STYLE_OPTIONS.find((opt) => opt.value === styleId);
        return option ? option.label : styleId;
    };

    const getWebPageName = (item: PageItem) => {
        return item.webPages?.name || item.webPage?.slug || "-";
    };

    const getOrder = (item: PageItem) => {
        return item.order || item.webPageItem?.order || 0;
    };

    const getLimitNumber = (item: PageItem) => {
        return item.limitNumber || item.webPageItem?.limitNumber || 0;
    };

    const getIsActive = (item: PageItem) => {
        return item.isActive ?? item.webPageItem?.isActive ?? 0;
    };

    if (!isOpen) return null;

    return (
        <div className='fixed inset-0 z-50 flex items-center justify-center'>
            {/* Backdrop */}
            <div className='absolute inset-0 bg-black/50' onClick={onClose} />

            {/* Modal */}
            <div className='bg-muted relative z-50 flex max-h-[80vh] w-[1000px] flex-col rounded-lg shadow-xl'>
                {/* Header */}
                <div className='border-b p-6'>
                    <div className='flex items-center justify-between'>
                        <div>
                            <h2 className='flex items-center gap-2 text-lg font-semibold'>
                                <ListOrdered className='h-5 w-5' />
                                Sort Page Items
                            </h2>
                            <p className='text-muted-foreground text-sm'>
                                Drag and drop rows to change the display order
                                of web pages
                            </p>
                        </div>
                        <Button
                            variant='ghost'
                            size='sm'
                            onClick={onClose}
                            className='h-8 w-8 p-0'
                        >
                            <X className='h-4 w-4' />
                        </Button>
                    </div>
                </div>

                {/* Content */}
                <div className='flex-1 overflow-hidden'>
                    {isLoading ? (
                        <SkeletonPage />
                    ) : (
                        <div className='h-[500px] overflow-y-auto'>
                            <div className='p-6'>
                                <table className='w-full'>
                                    <thead className='sticky top-0 border-b'>
                                        <tr className='text-left text-sm font-medium text-gray-500'>
                                            <th className='w-12 pr-2 pb-3 pl-4'></th>
                                            <th className='w-16 px-2 pb-3'>
                                                No
                                            </th>
                                            <th className='px-2 pb-3'>Name</th>
                                            <th className='px-2 pb-3'>
                                                Item Type
                                            </th>
                                            <th className='px-2 pb-3'>Style</th>
                                            <th className='px-2 pb-3'>
                                                Web Page
                                            </th>
                                            <th className='w-20 px-2 pb-3'>
                                                Order
                                            </th>
                                            <th className='w-20 px-2 pb-3'>
                                                Limit
                                            </th>
                                            <th className='w-20 px-2 pb-3'>
                                                Status
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {items.map((item) => (
                                            <tr
                                                key={item.id}
                                                className={`cursor-move border-b transition-colors hover:opacity-80 ${
                                                    draggedItem?.id === item.id
                                                        ? "bg-blue-50 opacity-50"
                                                        : ""
                                                }`}
                                                draggable
                                                onDragStart={(e) =>
                                                    handleDragStart(e, item)
                                                }
                                                onDragOver={handleDragOver}
                                                onDrop={(e) =>
                                                    handleDrop(e, item)
                                                }
                                            >
                                                <td className='py-3 pr-2 pl-4'>
                                                    <GripVertical className='h-4 w-4 text-gray-400' />
                                                </td>
                                                <td className='px-2 py-3'>
                                                    <div className='flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-medium text-blue-600'>
                                                        {item.tempOrder}
                                                    </div>
                                                </td>
                                                <td className='px-2 py-3'>
                                                    <div className='text-sm font-medium'>
                                                        {getItemName(item)}
                                                    </div>
                                                </td>
                                                <td className='px-2 py-3'>
                                                    <Badge
                                                        variant='default'
                                                        className='text-xs'
                                                    >
                                                        {getItemType(item)}
                                                    </Badge>
                                                </td>
                                                <td className='px-2 py-3'>
                                                    <Badge
                                                        variant='success'
                                                        className='text-xs'
                                                    >
                                                        {getStyleId(item)}
                                                    </Badge>
                                                </td>
                                                <td className='px-2 py-3'>
                                                    <div className='text-sm font-medium'>
                                                        {getWebPageName(item)}
                                                    </div>
                                                </td>
                                                <td className='px-2 py-3'>
                                                    <div className='text-sm font-medium'>
                                                        {getOrder(item)}
                                                    </div>
                                                </td>
                                                <td className='px-2 py-3'>
                                                    <div className='text-sm'>
                                                        {getLimitNumber(item)}
                                                    </div>
                                                </td>
                                                <td className='px-2 py-3'>
                                                    <Badge
                                                        variant={
                                                            getIsActive(item)
                                                                ? "success"
                                                                : "default"
                                                        }
                                                        className='text-xs'
                                                    >
                                                        {getIsActive(item)
                                                            ? "Active"
                                                            : "Inactive"}
                                                    </Badge>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className='border-t p-6'>
                    <div className='flex justify-end gap-2'>
                        <Button
                            variant='outline'
                            onClick={onClose}
                            disabled={isSaving}
                        >
                            <X className='mr-2 h-4 w-4' />
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSave}
                            disabled={isLoading || isSaving}
                        >
                            <Save className='mr-2 h-4 w-4' />
                            {isSaving ? "Saving..." : "Save"}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
