import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import HistoryLuckyDraw from "./history-lucky-draw";
import CodeLuckyDraw from "./code-lucky-draw";
import ListLuckyDrawPage from "./list-lucky-draw";
import { IconPlus } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { useRouter, useSearchParams } from "next/navigation";
import ProtectedRole from "@/components/ProtectedRole";
import { PERMISSIONS } from "@/config/permissions";

export function LuckyDrawTabs() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const tab = searchParams.get("tab") || "list";

    const handleTabChange = (value: string) => {
        const newParams = new URLSearchParams();

        newParams.set("tab", value);

        router.push(`?${newParams.toString()}`);
    };

    return (
        <Tabs value={tab} onValueChange={handleTabChange}>
            <div className='mb-4 flex items-center justify-between'>
                <TabsList className='flex h-10 rounded-lg p-1 md:w-fit'>
                    <TabsTrigger className='md:px-12' value='list'>
                        List Lucky Draw
                    </TabsTrigger>
                    <TabsTrigger className='md:px-12' value='history'>
                        History
                    </TabsTrigger>
                    <TabsTrigger className='md:px-12' value='code'>
                        Code
                    </TabsTrigger>
                </TabsList>
                <ProtectedRole id={PERMISSIONS.LuckyDraw.roles.createLuckyDraw}>
                    {tab === "list" && (
                        <Link
                            href={`/lucky-event-management/lucky-draw/new`}
                            className={cn(
                                buttonVariants(),
                                "flex items-center gap-1 text-xs md:text-sm"
                            )}
                        >
                            <IconPlus className='h-4 w-4' /> Add New
                        </Link>
                    )}
                </ProtectedRole>
            </div>

            <ProtectedRole id={PERMISSIONS.LuckyDraw.roles.viewLuckyDraw}>
                {tab === "list" && <ListLuckyDrawPage />}
            </ProtectedRole>

            <ProtectedRole
                id={PERMISSIONS.LuckyDraw.roles.viewLuckyDrawHistory}
            >
                {tab === "history" && <HistoryLuckyDraw />}
            </ProtectedRole>

            <ProtectedRole id={PERMISSIONS.LuckyDraw.roles.viewLuckyDrawCode}>
                {tab === "code" && <CodeLuckyDraw />}
            </ProtectedRole>
        </Tabs>
    );
}
