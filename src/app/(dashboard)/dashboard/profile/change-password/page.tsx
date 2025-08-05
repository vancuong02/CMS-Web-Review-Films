import ChangePasswordViewPage from "@/features/profile/components/change-password-page";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Change Password",
    description: "Change your password"
};

export default function ChangePasswordPage() {
    return <ChangePasswordViewPage />;
}
