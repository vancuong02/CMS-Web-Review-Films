"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle
} from "@/components/ui/card";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/store/useAuth";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const profileFormSchema = z.object({
    fullName: z.string().min(2, "Full name must be at least 2 characters"),
    username: z.string().min(3, "Username must be at least 3 characters"),
    phone: z.string().regex(/^[0-9]{10}$/, "Phone number must be 10 digits")
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

export default function ProfileEditViewPage() {
    const { fetchUser } = useAuthStore();

    const { user, updateUser } = useAuthStore();
    const router = useRouter();

    const form = useForm<ProfileFormValues>({
        resolver: zodResolver(profileFormSchema),
        defaultValues: {
            fullName: user?.fullName || "",
            username: user?.username || "",
            phone: user?.phone || ""
        }
    });

    if (!user) {
        return (
            <div className='flex w-full flex-col items-center justify-center p-4'>
                <p className='text-muted-foreground'>
                    Please sign in to edit your profile
                </p>
            </div>
        );
    }

    async function onSubmit(data: ProfileFormValues) {
        try {
            await updateUser(data);
            toast.success("Profile updated successfully");
            await fetchUser();
            router.push("/dashboard/profile");
        } catch (error) {
            toast.error("Failed to update profile");
        }
    }

    return (
        <div className='container mx-auto flex w-full flex-col gap-6 p-4'>
            <Card>
                <CardHeader>
                    <CardTitle>Edit Profile</CardTitle>
                    <CardDescription>
                        Update your profile information
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form
                            onSubmit={form.handleSubmit(onSubmit)}
                            className='space-y-6'
                        >
                            <FormField
                                control={form.control}
                                name='fullName'
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Full Name</FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder='Enter your full name'
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name='username'
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Username</FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder='Enter your username'
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name='phone'
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Phone Number</FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder='Enter your phone number'
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <div className='flex gap-4'>
                                <Button type='submit'>Save Changes</Button>
                                <Button
                                    type='button'
                                    variant='outline'
                                    onClick={() =>
                                        router.push("/dashboard/profile")
                                    }
                                >
                                    Cancel
                                </Button>
                            </div>
                        </form>
                    </Form>
                </CardContent>
            </Card>
        </div>
    );
}
