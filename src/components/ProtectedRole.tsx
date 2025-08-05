import { usePagePermissionRole } from "@/hooks/usePermissionsRole";

const ProtectedRole = ({
    children,
    id
}: {
    children: React.ReactNode;
    id: number;
}) => {
    const { hasPermission, isLoading } = usePagePermissionRole(id);

    if (isLoading) {
        return null;
    }

    if (!hasPermission) {
        return null;
    }

    return children;
};

export default ProtectedRole;
