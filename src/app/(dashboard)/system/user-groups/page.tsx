import { Metadata } from "next";
import UserGroupView from "@/features/user/user-group-view";

export const metadata: Metadata = {
    title: "Nhóm người dùng",
    description: "Quản lý nhóm người dùng"
};

export default function UserGroupPage() {
    return <UserGroupView />;
}
