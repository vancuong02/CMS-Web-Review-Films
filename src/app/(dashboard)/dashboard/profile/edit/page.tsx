import ProfileEditViewPage from "@/features/profile/components/profile-edit-page";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Edit Profile",
    description: "Edit your profile"
};

export default function ProfileEditPage() {
    return <ProfileEditViewPage />;
}
