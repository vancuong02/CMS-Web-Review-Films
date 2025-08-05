import LuckySpinListTable from "../tables/lucky-spin/lucky-spin-list";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import ResultLuckySpinList from "../tables/result/result-lucky-spin";
import HistoryLuckySpinList from "../tables/history/history-lucky-spin";
import ProtectedRole from "@/components/ProtectedRole";
import { PERMISSIONS } from "@/config/permissions";

export function LuckySpinContainer() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const currentTab = searchParams.get("tab") || "lucky-spin";

    const handleTabChange = (value: string) => {
        const current = new URLSearchParams();
        if (value) {
            current.set("tab", value);
        }

        const search = current.toString();
        const query = search ? `?${search}` : "";

        router.replace(`${pathname}${query}`);
    };

    return (
        <>
            <div className='mb-2 flex h-10 w-full gap-2 rounded-lg p-1 md:w-fit'>
                <Button
                    variant={
                        currentTab === "lucky-spin" ? "default" : "outline"
                    }
                    onClick={() => handleTabChange("lucky-spin")}
                    className='md:px-12'
                >
                    Lucky Spin List
                </Button>
                <Button
                    variant={currentTab === "history" ? "default" : "outline"}
                    onClick={() => handleTabChange("history")}
                    className='md:px-12'
                >
                    Receiving History
                </Button>
                <Button
                    variant={currentTab === "result" ? "default" : "outline"}
                    onClick={() => handleTabChange("result")}
                    className='md:px-12'
                >
                    Spin History
                </Button>
            </div>

            <ProtectedRole id={PERMISSIONS.LuckySpin.roles.viewLuckySpin}>
                {currentTab === "lucky-spin" && <LuckySpinListTable />}
            </ProtectedRole>
            <ProtectedRole
                id={PERMISSIONS.LuckySpin.roles.viewLuckySpinHistory}
            >
                {currentTab === "history" && <HistoryLuckySpinList />}
            </ProtectedRole>
            <ProtectedRole id={PERMISSIONS.LuckySpin.roles.viewLuckySpinResult}>
                {currentTab === "result" && <ResultLuckySpinList />}
            </ProtectedRole>
        </>
    );
}
