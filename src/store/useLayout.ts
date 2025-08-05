import { PageRole } from "@/types/user.type";
import { create } from "zustand";

type LayoutStore = {
    sidebarList: PageRole[];
    setSidebarList: (sidebarList: PageRole[]) => void;
};

export const useLayoutStore = create<LayoutStore>((set) => ({
    sidebarList: [],
    setSidebarList: (sidebarList: PageRole[]) => set({ sidebarList })
}));
