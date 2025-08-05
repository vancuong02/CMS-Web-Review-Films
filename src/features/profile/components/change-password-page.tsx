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
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/store/useAuth";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Label } from "@/components/ui/label";

const passwordFormSchema = z
    .object({
        currentPassword: z
            .string()
            .min(2, "Current password must be at least 2 characters"),
        newPassword: z
            .string()
            .min(2, "New password must be at least 2 characters"),
        // .regex(
        //     /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        //     'Password must contain at least one uppercase letter, one lowercase letter, and one number'
        // )
        confirmPassword: z.string()
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
        message: "Passwords don't match",
        path: ["confirmPassword"]
    });

type PasswordFormValues = z.infer<typeof passwordFormSchema>;

export default function ChangePasswordPage() {
    const { user, changePassword } = useAuthStore();
    const router = useRouter();

    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false
    });
    const togglePasswordVisibility = (field: "current" | "new" | "confirm") => {
        setShowPasswords((prev) => ({
            ...prev,
            [field]: !prev[field]
        }));
    };

    const form = useForm<PasswordFormValues>({
        resolver: zodResolver(passwordFormSchema),
        defaultValues: {
            currentPassword: "",
            newPassword: "",
            confirmPassword: ""
        }
    });

    if (!user) {
        return (
            <div className='flex w-full flex-col items-center justify-center p-4'>
                <p className='text-muted-foreground'>
                    Please sign in to change your password
                </p>
            </div>
        );
    }

    async function onSubmit(data: PasswordFormValues) {
        try {
            // Here you would typically make an API call to change the password
            await changePassword(data.currentPassword, data.newPassword);
            toast.success("Password changed successfully");
            router.push("/dashboard/profile");
        } catch (error) {
            toast.error((error as any).message || "Failed to change password");
        }
    }

    const PasswordInput = ({
        id,
        label,
        field,
        showPassword,
        onToggle
    }: {
        id: string;
        label: string;
        field: "currentPassword" | "newPassword" | "confirmPassword";
        showPassword: boolean;
        onToggle: () => void;
    }) => (
        <div className='grid gap-2'>
            <Label htmlFor={id} className='font-medium'>
                {label}
            </Label>
            <div className='relative'>
                <Input
                    id={id}
                    type={showPassword ? "text" : "password"}
                    {...form.register(field)}
                    className={
                        form.formState.errors[field] ? "border-red-500" : ""
                    }
                />
                <Button
                    type='button'
                    variant='ghost'
                    size='icon'
                    className='absolute top-1/2 right-2 h-8 w-8 -translate-y-1/2'
                    onClick={onToggle}
                >
                    {showPassword ? (
                        <EyeOff className='h-4 w-4' />
                    ) : (
                        <Eye className='h-4 w-4' />
                    )}
                </Button>
            </div>
            {form.formState.errors[field] && (
                <p className='text-sm text-red-500'>
                    {form.formState.errors[field]?.message}
                </p>
            )}
        </div>
    );

    return (
        <div className='container mx-auto flex w-full max-w-2xl flex-col gap-6 p-4'>
            <Card>
                <CardHeader>
                    <CardTitle>Change Password</CardTitle>
                    <CardDescription>
                        Update your password securely
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form
                            onSubmit={form.handleSubmit(onSubmit)}
                            className='space-y-6'
                        >
                            <div className='space-y-4'>
                                <PasswordInput
                                    id='currentPassword'
                                    label='Current password'
                                    field='currentPassword'
                                    showPassword={showPasswords.current}
                                    onToggle={() =>
                                        togglePasswordVisibility("current")
                                    }
                                />
                                <PasswordInput
                                    id='newPassword'
                                    label='New password'
                                    field='newPassword'
                                    showPassword={showPasswords.new}
                                    onToggle={() =>
                                        togglePasswordVisibility("new")
                                    }
                                />
                                <PasswordInput
                                    id='confirmPassword'
                                    label='Confirm new password'
                                    field='confirmPassword'
                                    showPassword={showPasswords.confirm}
                                    onToggle={() =>
                                        togglePasswordVisibility("confirm")
                                    }
                                />
                            </div>
                            <div className='flex gap-4'>
                                <Button type='submit'>Change Password</Button>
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
