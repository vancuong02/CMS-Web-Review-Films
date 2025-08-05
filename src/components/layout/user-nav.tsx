"use client";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { UserAvatarProfile } from "@/components/user-avatar-profile";
import { useAuthStore } from "@/store/useAuth";
import { IconLogout, IconUser } from "@tabler/icons-react";
import { useRouter } from "next/navigation";

export function UserNav() {
    const { user, logOut } = useAuthStore();
    const router = useRouter();
    if (user) {
        return (
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        variant='ghost'
                        className='relative h-8 w-8 rounded-full'
                    >
                        <UserAvatarProfile user={user} />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                    className='w-56'
                    align='end'
                    sideOffset={10}
                    forceMount
                >
                    <DropdownMenuLabel className='font-normal'>
                        <div className='flex flex-col space-y-1'>
                            <p className='text-sm leading-none font-medium'>
                                {user.fullName}
                            </p>
                            <p className='text-muted-foreground text-xs leading-none'>
                                {user.phone}
                            </p>
                        </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                        <DropdownMenuItem
                            onClick={() => router.push("/dashboard/profile")}
                        >
                            <IconUser className='mr-2 h-4 w-4' />
                            Profile
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={logOut}>
                        <IconLogout className='mr-2 h-4 w-4' />
                        {/* <SignOutButton redirectUrl='/auth/sign-in' /> */}
                        Sign Out
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        );
    }
}
