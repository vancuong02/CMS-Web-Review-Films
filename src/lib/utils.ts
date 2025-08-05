import { PageRole } from "@/types/user.type";
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatBytes(
    bytes: number,
    opts: {
        decimals?: number;
        sizeType?: "accurate" | "normal";
    } = {}
) {
    const { decimals = 0, sizeType = "normal" } = opts;

    const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
    const accurateSizes = ["Bytes", "KiB", "MiB", "GiB", "TiB"];
    if (bytes === 0) return "0 Byte";
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, i)).toFixed(decimals)} ${
        sizeType === "accurate"
            ? (accurateSizes[i] ?? "Bytest")
            : (sizes[i] ?? "Bytes")
    }`;
}

export function arrayToTree(flatArray: PageRole[]): PageRole[] {
    // Tạo Map để tra cứu nhanh các node theo id
    const nodeMap = new Map<number, PageRole>();
    const result: PageRole[] = [];

    // Khởi tạo tất cả nodes và thêm vào Map
    flatArray.forEach((item) => {
        const node: PageRole = { ...item, children: [] };
        nodeMap.set(item.id, node);
    });

    // Xây dựng cấu trúc tree
    flatArray.forEach((item) => {
        const node = nodeMap.get(item.id)!;

        if (item.parentId === 0) {
            // Node gốc (parentId = 0)
            result.push(node);
        } else {
            // Node con - thêm vào children của parent
            const parent = nodeMap.get(item.parentId);
            if (parent) {
                parent.children!.push(node);
            }
        }
    });

    // Sắp xếp theo menuIndex ở mỗi cấp
    const sortByMenuIndex = (nodes: PageRole[]) => {
        nodes.sort((a, b) => a.menuIndex - b.menuIndex);
        nodes.forEach((node) => {
            if (node.children && node.children.length > 0) {
                sortByMenuIndex(node.children);
            }
        });
    };

    sortByMenuIndex(result);
    return result;
}

/**
 * Phiên bản tối ưu hơn với filter cho root nodes
 */
export function arrayToTreeOptimized(flatArray: PageRole[]): PageRole[] {
    const nodeMap = new Map<number, PageRole & { children: PageRole[] }>();

    // Khởi tạo tất cả nodes
    flatArray.forEach((item) => {
        nodeMap.set(item.id, { ...item, children: [] });
    });

    const rootNodes: PageRole[] = [];

    // Xây dựng tree trong một lần duyệt
    flatArray.forEach((item) => {
        const node = nodeMap.get(item.id)!;

        if (item.parentId === 0) {
            rootNodes.push(node);
        } else {
            const parent = nodeMap.get(item.parentId);
            if (parent) {
                parent.children.push(node);
            }
        }
    });

    // Sắp xếp tất cả nodes theo menuIndex
    const sortTree = (nodes: PageRole[]) => {
        nodes.sort((a, b) => a.menuIndex - b.menuIndex);
        nodes.forEach((node) => {
            if (node.children?.length) {
                sortTree(node.children);
            }
        });
    };

    sortTree(rootNodes);
    return rootNodes;
}

export const formatNumber = (num: number | undefined) => {
    if (!num || num === undefined || num === null) return "0";
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString() ?? "0";
};
