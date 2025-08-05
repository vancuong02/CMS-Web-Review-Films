import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Overview Dashboard",
    description: "Overview Dashboard"
};

export default function OverViewLayout({
    children
}: {
    children: React.ReactNode;
}) {
    return <section>{children}</section>;
}
