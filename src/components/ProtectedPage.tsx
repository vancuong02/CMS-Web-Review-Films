import { usePagePermission } from "@/hooks/usePermissions";
import Unauthorized from "@/components/Unauthorized";
import { TPermission } from "@/config/permissions";

const ProtectedPage = ({
    children,
    pageData
}: {
    children: React.ReactNode;
    pageData: TPermission;
}) => {
    const { hasPermission, isLoading } = usePagePermission(pageData);

    if (isLoading) {
        return null;
    }

    if (!hasPermission) {
        return <Unauthorized />;
    }

    return children;
};

export default ProtectedPage;
