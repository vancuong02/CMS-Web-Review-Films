import { TPermission } from "@/config/permissions";
import { PageRole } from "@/types/user.type";

export const checkPagePermission = (
    pageData: TPermission,
    pageRoles: PageRole[]
) => {
    return pageRoles.some((pageRole) => pageRole.id === pageData.id);
};

export const checkPermissionByRole = (
    pageRoles: PageRole[],
    roleId: number
) => {
    return pageRoles.some((pageRole) =>
        pageRole.roles.split(",").includes(String(roleId))
    );
};
