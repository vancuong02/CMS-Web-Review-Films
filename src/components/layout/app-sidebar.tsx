"use client";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger
} from "@/components/ui/collapsible";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
    SidebarRail,
    useSidebar
} from "@/components/ui/sidebar";
import { useMediaQuery } from "@/hooks/use-media-query";
import {
    IconBell,
    IconChevronRight,
    IconChevronsDown,
    IconCreditCard,
    IconLogout,
    IconPhotoUp,
    IconUserCircle
} from "@tabler/icons-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import * as React from "react";
// import { Icons } from '../icons';
import { Icon } from "@iconify/react";
import { cn } from "@/lib/utils";

import { useLayoutStore } from "@/store/useLayout";
import { UserAvatarProfile } from "../user-avatar-profile";
import { useAuthStore } from "@/store/useAuth";
import Image from "next/image";
export const company = {
    name: "Acme Inc",
    logo: IconPhotoUp,
    plan: "Enterprise"
};

const tenants = [
    { id: "1", name: "Acme Inc" },
    { id: "2", name: "Beta Corp" },
    { id: "3", name: "Gamma Ltd" }
];

export default function AppSidebar() {
    const pathname = usePathname();
    const { isOpen } = useMediaQuery();
    // const { user } = useUser();
    const router = useRouter();

    const { user } = useAuthStore();

    const { sidebarList } = useLayoutStore();
    const { open } = useSidebar();

    React.useEffect(() => {
        // Side effects based on sidebar state changes
    }, [isOpen]);

    const handleSignOut = () => {
        useAuthStore.getState().logOut();
    };

    return (
        <Sidebar collapsible='icon'>
            <SidebarHeader>
                {/* <OrgSwitcher
                    tenants={tenants}
                    defaultTenant={activeTenant}
                    onTenantSwitch={handleSwitchTenant}
                /> */}
                <div className='flex w-full justify-center'>
                    <Link href={"/"}>
                        {open ? (
                            <Image
                                src={"/logo.png"}
                                alt='logo'
                                width={150}
                                height={250}
                            />
                        ) : (
                            <Image
                                src={"/favicon.png"}
                                alt='logo'
                                width={100}
                                height={100}
                            />
                        )}
                    </Link>
                </div>
            </SidebarHeader>
            <SidebarContent className='overflow-x-hidden'>
                <SidebarGroup>
                    {/* <SidebarGroupLabel>Overview</SidebarGroupLabel> */}
                    <SidebarMenu>
                        {sidebarList.map((item) => {
                            return item?.children &&
                                item?.children?.length > 0 ? (
                                <Collapsible
                                    key={item.pageName}
                                    asChild
                                    defaultOpen={true}
                                    className='group/collapsible'
                                >
                                    <SidebarMenuItem>
                                        <CollapsibleTrigger asChild>
                                            <SidebarMenuButton
                                                tooltip={item.pageName}
                                                isActive={
                                                    pathname === item.pageUrl
                                                }
                                                className={cn(
                                                    "transition-all duration-200",
                                                    pathname === item.pageUrl &&
                                                        "bg-primary/10 text-primary font-medium shadow-sm"
                                                )}
                                            >
                                                {item.pageIcon && (
                                                    <Icon
                                                        icon={item.pageIcon}
                                                        width={30}
                                                        height={30}
                                                        className={cn(
                                                            "transition-colors duration-200",
                                                            pathname ===
                                                                item.pageUrl &&
                                                                "text-primary"
                                                        )}
                                                    />
                                                )}
                                                <span>{item.pageName}</span>
                                                <IconChevronRight className='ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90' />
                                            </SidebarMenuButton>
                                        </CollapsibleTrigger>
                                        <CollapsibleContent>
                                            <SidebarMenuSub>
                                                {item.children?.map(
                                                    (subItem) => (
                                                        <SidebarMenuSubItem
                                                            key={
                                                                subItem.pageName
                                                            }
                                                        >
                                                            <SidebarMenuSubButton
                                                                asChild
                                                                isActive={
                                                                    pathname ===
                                                                    subItem.pageUrl
                                                                }
                                                                className={cn(
                                                                    "transition-all duration-200",
                                                                    pathname ===
                                                                        subItem.pageUrl &&
                                                                        "bg-primary/10 text-primary font-medium shadow-sm"
                                                                )}
                                                            >
                                                                <Link
                                                                    href={
                                                                        subItem.pageUrl
                                                                    }
                                                                >
                                                                    <span>
                                                                        {
                                                                            subItem.pageName
                                                                        }
                                                                    </span>
                                                                </Link>
                                                            </SidebarMenuSubButton>
                                                        </SidebarMenuSubItem>
                                                    )
                                                )}
                                            </SidebarMenuSub>
                                        </CollapsibleContent>
                                    </SidebarMenuItem>
                                </Collapsible>
                            ) : (
                                <SidebarMenuItem key={item.pageName}>
                                    <SidebarMenuButton
                                        asChild
                                        tooltip={item.pageName}
                                        isActive={pathname === item.pageUrl}
                                        className={cn(
                                            "transition-all duration-200",
                                            pathname === item.pageUrl &&
                                                "bg-primary/10 text-primary font-medium shadow-sm"
                                        )}
                                    >
                                        <Link href={item.pageUrl}>
                                            {item.pageIcon && (
                                                <Icon
                                                    icon={item.pageIcon}
                                                    width={30}
                                                    height={30}
                                                    className={cn(
                                                        "transition-colors duration-200",
                                                        pathname ===
                                                            item.pageUrl &&
                                                            "text-primary"
                                                    )}
                                                />
                                            )}
                                            <span>{item.pageName}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            );
                        })}
                    </SidebarMenu>
                </SidebarGroup>
            </SidebarContent>
            <SidebarFooter>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <SidebarMenuButton
                                    size='lg'
                                    className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground'
                                >
                                    {user && (
                                        <UserAvatarProfile
                                            className='h-8 w-8 rounded-lg'
                                            showInfo
                                            user={user}
                                        />
                                    )}
                                    <IconChevronsDown className='ml-auto size-4' />
                                </SidebarMenuButton>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                className='w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg'
                                side='bottom'
                                align='end'
                                sideOffset={4}
                            >
                                <DropdownMenuLabel className='p-0 font-normal'>
                                    <div className='px-1 py-1.5'>
                                        {user && (
                                            <UserAvatarProfile
                                                className='h-8 w-8 rounded-lg'
                                                showInfo
                                                user={user}
                                            />
                                        )}
                                    </div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />

                                <DropdownMenuGroup>
                                    <DropdownMenuItem
                                        onClick={() =>
                                            router.push("/dashboard/profile")
                                        }
                                    >
                                        <IconUserCircle className='mr-2 h-4 w-4' />
                                        Profile
                                    </DropdownMenuItem>
                                </DropdownMenuGroup>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={handleSignOut}>
                                    <IconLogout className='mr-2 h-4 w-4' />
                                    Sign Out
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    );
}
