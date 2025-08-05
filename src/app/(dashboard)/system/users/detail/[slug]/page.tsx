"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import userService from "@/services/user.service";
import { User } from "@/types/user.type";
import { Heading } from "@/components/ui/heading";

export default function PageDetailUser() {
    const [user, setUser] = useState<User | null>(null);

    const params = useParams();
    const slug = Number(params.slug);

    const fetchUser = useCallback(async () => {
        try {
            if (!slug) return;
            const res = await userService.getUserById(slug);
            setUser(res);
        } catch (error) {}
    }, [slug]);

    useEffect(() => {
        fetchUser();
    }, [fetchUser]);

    return (
        <div className='space-y-4 p-4 md:px-6'>
            <Heading title='Users' description='User details' />
            <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                <Card>
                    <CardHeader>
                        <CardTitle>Profile Information</CardTitle>
                        <CardDescription>
                            View and manage user account information
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className='flex items-center space-x-4'>
                            <Avatar className='h-20 w-20'>
                                <AvatarImage
                                    alt={user?.fullName}
                                    src={
                                        user?.avatar ||
                                        "/images/empty-image.jpg"
                                    }
                                />
                                <AvatarFallback>
                                    {user?.fullName}
                                </AvatarFallback>
                            </Avatar>
                            <div>
                                <h3 className='text-2xl font-bold'>
                                    {user?.fullName}
                                </h3>
                                <p className='text-gray-500'>
                                    @{user?.username}
                                </p>
                            </div>
                        </div>
                        <div className='mt-6 grid grid-cols-2 gap-4'>
                            <div>
                                <p className='text-sm text-gray-500'>
                                    Phone number
                                </p>
                                <p>{user?.phone}</p>
                            </div>
                            <div>
                                <p className='text-sm text-gray-500'>Status</p>
                                <Badge
                                    variant={
                                        user?.status === "ACTIVE"
                                            ? "success"
                                            : "destructive"
                                    }
                                >
                                    {user?.status === "ACTIVE"
                                        ? "Active"
                                        : "Inactive"}
                                </Badge>
                            </div>
                            <div>
                                <p className='text-sm text-gray-500'>
                                    Creation time
                                </p>
                                <p>{user?.createTime}</p>
                            </div>
                            <div>
                                <p className='text-sm text-gray-500'>
                                    Last updated
                                </p>
                                <p>{user?.updateTime}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Groups</CardTitle>
                        <CardDescription>Groups are members</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className='space-y-4'>
                            {user?.groups.map((group) => (
                                <div
                                    key={group.id}
                                    className='rounded-lg border p-4'
                                >
                                    <div className='flex items-center justify-between'>
                                        <h4 className='font-semibold'>
                                            {group.groupName}
                                        </h4>
                                        <Badge
                                            variant={
                                                group.status === 1
                                                    ? "success"
                                                    : "destructive"
                                            }
                                        >
                                            {group.status === 1
                                                ? "Active"
                                                : "Inactive"}
                                        </Badge>
                                    </div>
                                    <p className='mt-2 text-sm text-gray-500'>
                                        {group.description}
                                    </p>
                                    <div className='mt-4 text-sm text-gray-500'>
                                        Last updated: {group.updateTime}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
