import { ICategoryTree, ICategoryTranslation } from "@/types/category.type";

export interface FlatCategoryRow {
    id: number;
    code: string;
    slug: string | null;
    parentId: number | null;
    menuId: number | null;
    icons: string | null;
    order: number;
    isFeatured: boolean;
    isActive: boolean;
    level: number | null;
    translations: ICategoryTranslation[];
    isParent: boolean;
    parentLabel?: string;
}

export function flattenCategoryData(data: ICategoryTree[]): FlatCategoryRow[] {
    const result: FlatCategoryRow[] = [];
    data.forEach((group) => {
        // Add parent row
        result.push({
            id: group.id,
            code: group.code,
            slug: group.slug,
            parentId: group.parentId,
            menuId: group.menuId,
            icons: group.icons,
            order: group.order,
            isFeatured: group.isFeatured,
            isActive: group.isActive,
            level: group.level,
            translations: group.translations,
            isParent: true
        });

        // Add child rows if they exist
        if (group.list && group.list.length > 0) {
            group.list.forEach((child: ICategoryTree) => {
                result.push({
                    id: child.id,
                    code: child.code,
                    slug: child.slug,
                    parentId: child.parentId,
                    menuId: child.menuId,
                    icons: child.icons,
                    order: child.order,
                    isFeatured: child.isFeatured,
                    isActive: child.isActive,
                    level: child.level,
                    translations: child.translations,
                    isParent: false,
                    parentLabel: group.translations[0]?.name // Using the first translation's name as parent label
                });
            });
        }
    });
    return result;
}
