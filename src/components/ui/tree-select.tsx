"use client";

import type React from "react";

import { useState, useMemo } from "react";
import { Check, ChevronDown, ChevronRight, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
    Popover,
    PopoverContent,
    PopoverTrigger
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";

export interface TreeNode {
    id: string;
    code?: string;
    label: string;
    children?: TreeNode[];
    disabled?: boolean;
}

interface TreeSelectProps {
    data: TreeNode[];
    value?: string | string[];
    onValueChange?: (value: string | string[]) => void;
    placeholder?: string;
    multiple?: boolean;
    searchable?: boolean;
    className?: string;
}

interface TreeItemProps {
    node: TreeNode;
    level: number;
    selectedValues: Set<string>;
    expandedNodes: Set<string>;
    multiple: boolean;
    onToggleExpand: (nodeId: string) => void;
    onSelect: (nodeId: string) => void;
    searchTerm: string;
}

function TreeItem({
    node,
    level,
    selectedValues,
    expandedNodes,
    multiple,
    onToggleExpand,
    onSelect,
    searchTerm
}: TreeItemProps) {
    const hasChildren = node.children && node.children.length > 0;
    const isExpanded = expandedNodes.has(node.id);
    const isSelected = selectedValues.has(node.id);

    // Filter children based on search term
    const filteredChildren = useMemo(() => {
        if (!hasChildren || !searchTerm) return node.children;

        const filterNodes = (nodes: TreeNode[]): TreeNode[] => {
            return nodes
                .filter((child) => {
                    const matchesSearch = child.label
                        .toLowerCase()
                        .includes(searchTerm.toLowerCase());
                    const hasMatchingChildren = child.children
                        ? filterNodes(child.children).length > 0
                        : false;
                    return matchesSearch || hasMatchingChildren;
                })
                .map((child) => ({
                    ...child,
                    children: child.children
                        ? filterNodes(child.children)
                        : undefined
                }));
        };

        return filterNodes(node.children!);
    }, [node.children, searchTerm, hasChildren]);

    // Don't render if node doesn't match search and has no matching children
    const shouldRender = useMemo(() => {
        if (!searchTerm) return true;
        const matchesSearch = node.label
            .toLowerCase()
            .includes(searchTerm.toLowerCase());
        const hasMatchingChildren =
            filteredChildren && filteredChildren.length > 0;
        return matchesSearch || hasMatchingChildren;
    }, [node.label, searchTerm, filteredChildren]);

    if (!shouldRender) return null;

    return (
        <div>
            <div
                className={`hover:bg-accent hover:text-accent-foreground flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1 ${isSelected ? "bg-accent text-accent-foreground" : ""} ${
                    node.disabled ? "cursor-not-allowed opacity-50" : ""
                }`}
                style={{ paddingLeft: `${level * 16 + 8}px` }}
                onClick={() => !node.disabled && onSelect(node.id)}
            >
                {hasChildren && (
                    <Button
                        variant='ghost'
                        size='sm'
                        className='h-4 w-4 p-0 hover:bg-transparent'
                        onClick={(e) => {
                            e.stopPropagation();
                            onToggleExpand(node.id);
                        }}
                    >
                        {isExpanded ? (
                            <ChevronDown className='h-3 w-3' />
                        ) : (
                            <ChevronRight className='h-3 w-3' />
                        )}
                    </Button>
                )}

                {!hasChildren && <div className='w-5' />}

                {multiple && (
                    <Checkbox
                        checked={isSelected}
                        disabled={node.disabled}
                        className='h-4 w-4'
                    />
                )}

                <span
                    className={`flex-1 text-sm ${isSelected && !multiple ? "font-medium" : ""}`}
                >
                    {node.label}
                </span>

                {!multiple && isSelected && (
                    <Check className='text-primary h-4 w-4' />
                )}
            </div>

            {hasChildren && isExpanded && filteredChildren && (
                <div>
                    {filteredChildren.map((child, index) => (
                        <TreeItem
                            key={`${child.id}-${index}`}
                            node={child}
                            level={level + 1}
                            selectedValues={selectedValues}
                            expandedNodes={expandedNodes}
                            multiple={multiple}
                            onToggleExpand={onToggleExpand}
                            onSelect={onSelect}
                            searchTerm={searchTerm}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export function TreeSelect({
    data,
    value,
    onValueChange,
    placeholder = "Select...",
    multiple = false,
    searchable = true,
    className
}: TreeSelectProps) {
    const [open, setOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());

    const selectedValues = useMemo(() => {
        if (multiple) {
            return new Set(Array.isArray(value) ? value : []);
        } else {
            return new Set(typeof value === "string" ? [value] : []);
        }
    }, [value, multiple]);

    const handleToggleExpand = (nodeId: string) => {
        const newExpanded = new Set(expandedNodes);
        if (newExpanded.has(nodeId)) {
            newExpanded.delete(nodeId);
        } else {
            newExpanded.add(nodeId);
        }
        setExpandedNodes(newExpanded);
    };

    const handleSelect = (nodeId: string) => {
        if (multiple) {
            const newSelected = new Set(selectedValues);
            if (newSelected.has(nodeId)) {
                newSelected.delete(nodeId);
            } else {
                newSelected.add(nodeId);
            }
            onValueChange?.(Array.from(newSelected));
        } else {
            onValueChange?.(nodeId);
            setOpen(false);
        }
    };

    const getSelectedLabels = () => {
        const findNodeById = (
            nodes: TreeNode[],
            id: string
        ): TreeNode | null => {
            for (const node of nodes) {
                if (node.id === id) return node;
                if (node.children) {
                    const found = findNodeById(node.children, id);
                    if (found) return found;
                }
            }
            return null;
        };

        return Array.from(selectedValues)
            .map((id) => findNodeById(data, id))
            .filter(Boolean)
            .map((node) => node!.label);
    };

    const selectedLabels = getSelectedLabels();

    const displayText = useMemo(() => {
        if (selectedLabels.length === 0) return placeholder;
        if (multiple) {
            if (selectedLabels.length === 1) return selectedLabels[0];
            return `${selectedLabels.length} items selected`;
        }
        return selectedLabels[0];
    }, [selectedLabels, placeholder, multiple]);

    const clearSelection = (e: React.MouseEvent) => {
        e.stopPropagation();
        onValueChange?.(multiple ? [] : "");
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant='outline'
                    role='combobox'
                    aria-expanded={open}
                    className={`w-full justify-between ${className}`}
                >
                    <span className='truncate'>{displayText}</span>
                    <div className='flex items-center gap-1'>
                        {selectedValues.size > 0 && (
                            <X
                                className='h-4 w-4 opacity-50 hover:opacity-100'
                                onClick={clearSelection}
                            />
                        )}
                        <ChevronDown className='h-4 w-4 shrink-0 opacity-50' />
                    </div>
                </Button>
            </PopoverTrigger>

            <PopoverContent
                align='start'
                className='p-2'
                style={{ width: "var(--radix-popover-trigger-width)" }}
            >
                <div className='flex flex-col'>
                    {searchable && (
                        <div className='border-b p-3'>
                            <div className='relative'>
                                <Search className='text-muted-foreground absolute top-2.5 left-2 h-4 w-4' />
                                <Input
                                    placeholder='Search...'
                                    value={searchTerm}
                                    onChange={(e) =>
                                        setSearchTerm(e.target.value)
                                    }
                                    className='pl-8'
                                />
                            </div>
                        </div>
                    )}

                    {multiple && selectedLabels.length > 0 && (
                        <div className='border-b p-3'>
                            <div className='flex flex-wrap gap-1'>
                                {selectedLabels.map((label, index) => (
                                    <Badge
                                        key={index}
                                        variant='default'
                                        className='text-xs'
                                    >
                                        {label}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    )}

                    <div
                        className='p-1'
                        style={{
                            maxHeight: "300px",
                            overflowY: "auto"
                        }}
                        onWheel={(e) => {
                            e.currentTarget.scrollTop += e.deltaY;
                        }}
                    >
                        {data.map((node, index) => (
                            <TreeItem
                                key={`${node.id}-${index}`}
                                node={node}
                                level={0}
                                selectedValues={selectedValues}
                                expandedNodes={expandedNodes}
                                multiple={multiple}
                                onToggleExpand={handleToggleExpand}
                                onSelect={handleSelect}
                                searchTerm={searchTerm}
                            />
                        ))}
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}
