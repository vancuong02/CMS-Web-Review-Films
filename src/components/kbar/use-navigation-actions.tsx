import { useRegisterActions } from "kbar";
import { useRouter } from "next/navigation";
import { useLayoutStore } from "@/store/useLayout";

const useNavigationActions = () => {
    const router = useRouter();
    const sidebarList = useLayoutStore((state) => state.sidebarList);

    const navigateTo = (url: string) => {
        router.push(url);
    };

    const navigationActions = sidebarList.flatMap((navItem) => {
        // Only include base action if the navItem has a real URL and is not just a container
        const baseAction = !navItem.children?.length
            ? {
                  id: `${navItem.pageName.toLowerCase()}Action`,
                  name: navItem.pageName,
                  keywords: navItem.pageName.toLowerCase(),
                  section: "Navigation",
                  subtitle: `Go to ${navItem.pageName}`,
                  perform: () => navigateTo(navItem.pageUrl)
              }
            : null;

        // Map child items into actions
        const childActions =
            navItem.children?.map((childItem) => ({
                id: `${childItem.pageName.toLowerCase()}Action`,
                name: childItem.pageName,
                keywords: childItem.pageName.toLowerCase(),
                section: navItem.pageName,
                subtitle: `Go to ${childItem.pageName}`,
                perform: () => navigateTo(childItem.pageUrl)
            })) ?? [];

        // Return only valid actions (ignoring null base actions for containers)
        return baseAction ? [baseAction, ...childActions] : childActions;
    });

    useRegisterActions(navigationActions, [sidebarList]);
};

export default useNavigationActions;
