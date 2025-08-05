"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ICustomer } from "@/types/customer.type";
import {
    User,
    Phone,
    Package,
    Crown,
    Clock,
    CreditCard,
    Shield,
    Gift,
    Repeat,
    KeyRound,
    Unlock,
    MessageCircle
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import customerService from "@/services/customer.service";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter
} from "@/components/ui/dialog";
import { Controller, useForm } from "react-hook-form";

import {
    Popover,
    PopoverContent,
    PopoverTrigger
} from "@/components/ui/popover";
import { CalendarIcon } from "@radix-ui/react-icons";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import ProtectedRole from "@/components/ProtectedRole";
import { PERMISSIONS } from "@/config/permissions";

interface CustomerInfoTabProps {
    customer: ICustomer;
}

export default function CustomerInfoTab({ customer }: CustomerInfoTabProps) {
    const router = useRouter();
    const { control, handleSubmit, reset } = useForm<any>({
        defaultValues: {
            vipExpiredAt: ""
        }
    });
    // State cho modal actions
    const [openModal, setOpenModal] = useState<null | string>(null);
    const [openModalVip, setOpenModalVip] = useState(false);
    const [loadingVip, setLoadingVip] = useState(false);
    const [inputValue, setInputValue] = useState(1);

    const [customerData, setCustomerData] = useState(customer);
    useEffect(() => {
        setCustomerData(customer);
    }, [customer]);

    // Reset form mỗi khi mở dialog bật VIP
    useEffect(() => {
        if (openModalVip && customerData.isVip !== 1) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            reset({ vipExpiredAt: today });
        }
        if (!openModalVip) {
            reset({ vipExpiredAt: null });
        }
    }, [openModalVip, customerData.isVip, reset]);

    const handleCompensatePool = () => setOpenModal("pool");
    const handleCompensateSpin = () => setOpenModal("spin");
    const handleCompensateCode = () => setOpenModal("code");
    const handleUnlockComment = () => setOpenModal("comment");

    const handleToggleVip = () => {
        if (customerData.isVip !== 1) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            reset({ vipExpiredAt: today });
        } else {
            reset({ vipExpiredAt: null });
        }
        setOpenModalVip(true);
    };

    const handleConfirm = async () => {
        if (openModal === "comment") {
            await customerService.openCommentByCustomerId(customer?.id);
            toast.success("Rating unlocked successfully");
            router.refresh();
        }
        setOpenModal(null);
    };
    const handleConfirmVip = handleSubmit(async (data) => {
        setLoadingVip(true);
        try {
            const payload: any = {
                status: customerData.isVip === 1 ? 0 : 1
            };
            if (customerData.isVip !== 1 && data.vipExpiredAt) {
                payload.vipExpiredAt = format(
                    data.vipExpiredAt,
                    "dd/MM/yyyy 23:59:59"
                );
            }

            await customerService.updateVipStatus(customerData.id, payload);
            const updatedCustomer = await customerService.getCustomerById(
                customerData.id
            );
            setCustomerData(updatedCustomer);
            toast.success(
                updatedCustomer.isVip === 1 ? "VIP enabled" : "VIP disabled"
            );
        } catch (e) {
            toast.error("An error occurred!");
        }
        setLoadingVip(false);
        setOpenModalVip(false);
    });

    return (
        <div className='space-y-4'>
            {/* Quick Actions */}
            <div className='mb-2 flex flex-wrap gap-2'>
                {/* <ProtectedRole id={PERMISSIONS.Customers.roles.compensatePool}>
                    <Button variant='outline' onClick={handleCompensatePool}>
                        <Gift className='mr-1 h-4 w-4' /> Compensate Pool
                    </Button>
                </ProtectedRole>
                <ProtectedRole id={PERMISSIONS.Customers.roles.compensateSpin}>
                    <Button variant='outline' onClick={handleCompensateSpin}>
                        <Repeat className='mr-1 h-4 w-4' /> Compensate Spin
                    </Button>
                </ProtectedRole>
                <ProtectedRole id={PERMISSIONS.Customers.roles.compensateCode}>
                    <Button variant='outline' onClick={handleCompensateCode}>
                        <KeyRound className='mr-1 h-4 w-4' /> Compensate Code
                    </Button>
                </ProtectedRole> */}

                <ProtectedRole id={PERMISSIONS.Customers.roles.enableVip}>
                    <Button
                        variant={
                            customerData.isVip === 1 ? "outline" : "default"
                        }
                        onClick={handleToggleVip}
                        disabled={loadingVip}
                    >
                        <Crown className='mr-1 h-4 w-4' />
                        {customerData.isVip === 1
                            ? "Disable VIP"
                            : "Enable VIP"}
                    </Button>
                </ProtectedRole>

                <ProtectedRole id={PERMISSIONS.Customers.roles.unlockRating}>
                    <Button
                        variant='outline'
                        onClick={handleUnlockComment}
                        disabled={customerData.isRating === 1}
                    >
                        <Unlock className='mr-1 h-4 w-4' /> Unlock Rating
                    </Button>
                </ProtectedRole>
            </div>
            <Dialog
                open={!!openModal}
                onOpenChange={(v) => !v && setOpenModal(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {openModal === "pool" && "Compensate Pool"}
                            {openModal === "spin" && "Compensate Spin"}
                            {openModal === "code" && "Compensate Code"}
                            {openModal === "comment" && "Unlock Rating"}
                        </DialogTitle>
                        <DialogDescription>
                            {openModal === "pool" &&
                                "Add pool compensation for this user. Please enter the quantity."}
                            {openModal === "spin" &&
                                "Add spin compensation for this user. Please enter the quantity."}
                            {openModal === "code" &&
                                "Add code compensation for this user. Please enter the quantity."}
                            {openModal === "comment" &&
                                "Unlock comment feature for this user."}
                        </DialogDescription>
                    </DialogHeader>
                    {(openModal === "pool" ||
                        openModal === "spin" ||
                        openModal === "code") && (
                        <div className='mb-4'>
                            <label className='mb-1 block text-sm font-medium'>
                                Quantity
                            </label>
                            <input
                                type='number'
                                min={1}
                                value={inputValue}
                                onChange={(e) =>
                                    setInputValue(Number(e.target.value))
                                }
                                className='w-full rounded border px-2 py-1 focus:ring-2 focus:ring-blue-400 focus:outline-none'
                            />
                        </div>
                    )}
                    <DialogFooter>
                        <Button
                            variant='outline'
                            onClick={() => setOpenModal(null)}
                        >
                            Cancel
                        </Button>
                        <Button onClick={handleConfirm}>Confirm</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                {/* Basic Information */}
                <Card>
                    <CardHeader className='pb-2'>
                        <CardTitle className='text-base font-semibold'>
                            Basic Information
                        </CardTitle>
                    </CardHeader>
                    <CardContent className='pt-0'>
                        <div className='space-y-3'>
                            <div className='flex items-center gap-3'>
                                <div className='rounded-lg bg-blue-50 p-1.5'>
                                    <User className='h-4 w-4 text-blue-600' />
                                </div>
                                <div>
                                    <p className='text-xs text-gray-500'>
                                        Username
                                    </p>
                                    <p className='text-sm font-medium'>
                                        {customerData.username}
                                    </p>
                                </div>
                            </div>
                            <div className='flex items-center gap-3'>
                                <div className='rounded-lg bg-green-50 p-1.5'>
                                    <Phone className='h-4 w-4 text-green-600' />
                                </div>
                                <div>
                                    <p className='text-xs text-gray-500'>
                                        Phone Number
                                    </p>
                                    <p className='text-sm font-medium'>
                                        {customerData.phoneNumber}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Package Information */}
                <Card>
                    <CardHeader className='pb-2'>
                        <CardTitle className='text-base font-semibold'>
                            Package Information
                        </CardTitle>
                    </CardHeader>
                    <CardContent className='pt-0'>
                        <div className='space-y-3'>
                            <div className='flex items-center gap-3'>
                                <div className='rounded-lg bg-purple-50 p-1.5'>
                                    <Package className='h-4 w-4 text-purple-600' />
                                </div>
                                <div>
                                    <p className='text-xs text-gray-500'>
                                        Package Code
                                    </p>
                                    <p className='text-sm font-medium'>
                                        {customerData.packageCode || "-"}
                                    </p>
                                </div>
                            </div>
                            <div className='flex items-center gap-3'>
                                <div className='rounded-lg bg-purple-50 p-1.5'>
                                    <CreditCard className='h-4 w-4 text-purple-600' />
                                </div>
                                <div>
                                    <p className='text-xs text-gray-500'>
                                        Package Amount
                                    </p>
                                    <p className='text-sm font-medium'>
                                        {customerData.packageAmount || "0"}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Status Information */}
                <Card>
                    <CardHeader className='pb-2'>
                        <CardTitle className='text-base font-semibold'>
                            Status Information
                        </CardTitle>
                    </CardHeader>
                    <CardContent className='pt-0'>
                        <div className='space-y-3'>
                            <div className='flex items-center gap-3'>
                                <div className='rounded-lg bg-amber-50 p-1.5'>
                                    <Crown className='h-4 w-4 text-amber-600' />
                                </div>
                                <div>
                                    <p className='text-xs text-gray-500'>
                                        VIP Status
                                    </p>
                                    <Badge
                                        variant={
                                            customerData.isVip === 1
                                                ? "success"
                                                : "default"
                                        }
                                        className='mt-0.5 flex items-center gap-1 px-2 py-0.5 text-xs'
                                    >
                                        <Crown
                                            className={cn(
                                                "h-3 w-3",
                                                customerData.isVip === 1
                                                    ? "text-yellow-500"
                                                    : "text-gray-400"
                                            )}
                                        />
                                        {customerData.isVip === 1
                                            ? "VIP Member"
                                            : "Standard Member"}
                                    </Badge>
                                </div>
                            </div>
                            {customerData.isVip === 1 &&
                                customerData.vipExpiredAt && (
                                    <div className='flex items-center gap-3'>
                                        <div className='rounded-lg bg-amber-50 p-1.5'>
                                            <Clock className='h-4 w-4 text-amber-600' />
                                        </div>
                                        <div>
                                            <p className='text-xs text-gray-500'>
                                                VIP Expiration
                                            </p>
                                            <p className='text-sm font-medium'>
                                                {new Date(
                                                    customerData.vipExpiredAt
                                                ).toLocaleString("vi-VN")}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            <div className='flex items-center gap-3'>
                                <div className='rounded-lg bg-red-50 p-1.5'>
                                    <Shield className='h-4 w-4 text-red-600' />
                                </div>
                                <div>
                                    <p className='text-xs text-gray-500'>
                                        Account Status
                                    </p>
                                    <Badge
                                        variant={
                                            customerData.status === "ACTIVE"
                                                ? "success"
                                                : "destructive"
                                        }
                                        className='mt-0.5 px-2 py-0.5 text-xs'
                                    >
                                        {customerData.status === "ACTIVE"
                                            ? "Active"
                                            : "Inactive"}
                                    </Badge>
                                </div>
                            </div>
                            <div className='flex items-center gap-3'>
                                <div className='rounded-lg bg-cyan-50 p-1.5'>
                                    <MessageCircle className='h-4 w-4 text-cyan-600' />
                                </div>
                                <div>
                                    <p className='text-xs text-gray-500'>
                                        Rating Status
                                    </p>
                                    <Badge
                                        variant={
                                            customerData.isRating === 1
                                                ? "success"
                                                : "destructive"
                                        }
                                        className='mt-0.5 px-2 py-0.5 text-xs'
                                    >
                                        {customerData.isRating === 1
                                            ? "Rated"
                                            : "Not Rated"}
                                    </Badge>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Time Information */}
                <Card>
                    <CardHeader className='pb-2'>
                        <CardTitle className='text-base font-semibold'>
                            Time Information
                        </CardTitle>
                    </CardHeader>
                    <CardContent className='pt-0'>
                        <div className='space-y-3'>
                            <div className='flex items-center gap-3'>
                                <div className='rounded-lg bg-indigo-50 p-1.5'>
                                    <Clock className='h-4 w-4 text-indigo-600' />
                                </div>
                                <div>
                                    <p className='text-xs text-gray-500'>
                                        Register Time
                                    </p>
                                    <p className='text-sm font-medium'>
                                        {customerData.registerTime
                                            ? new Date(
                                                  customerData.registerTime
                                              ).toLocaleString("vi-VN")
                                            : "-"}
                                    </p>
                                </div>
                            </div>
                            <div className='flex items-center gap-3'>
                                <div className='rounded-lg bg-indigo-50 p-1.5'>
                                    <Clock className='h-4 w-4 text-indigo-600' />
                                </div>
                                <div>
                                    <p className='text-xs text-gray-500'>
                                        Renew Time
                                    </p>
                                    <p className='text-sm font-medium'>
                                        {customerData.renewTime
                                            ? new Date(
                                                  customerData.renewTime
                                              ).toLocaleString("vi-VN")
                                            : "-"}
                                    </p>
                                </div>
                            </div>
                            <div className='flex items-center gap-3'>
                                <div className='rounded-lg bg-indigo-50 p-1.5'>
                                    <Clock className='h-4 w-4 text-indigo-600' />
                                </div>
                                <div>
                                    <p className='text-xs text-gray-500'>
                                        Unregister Time
                                    </p>
                                    <p className='text-sm font-medium'>
                                        {customerData.unregisterTime
                                            ? new Date(
                                                  customerData.unregisterTime
                                              ).toLocaleString("vi-VN")
                                            : "-"}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Dialog xác nhận bật/tắt VIP */}
            <Dialog open={openModalVip} onOpenChange={setOpenModalVip}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {customerData.isVip === 1
                                ? "Disable VIP for this customer?"
                                : "Enable VIP for this customer?"}
                        </DialogTitle>
                        <DialogDescription>
                            {customerData.isVip === 1
                                ? "The customer will lose VIP privileges. Are you sure you want to disable VIP?"
                                : "The customer will receive VIP privileges. Are you sure you want to enable VIP?"}
                        </DialogDescription>
                    </DialogHeader>
                    {/* Nếu đang bật VIP thì hiện input date */}
                    {customerData.isVip !== 1 && (
                        <div className='mb-4'>
                            <label className='mb-1 block text-sm font-medium'>
                                VIP Expiration Date
                            </label>
                            <Controller
                                control={control}
                                name='vipExpiredAt'
                                render={({ field }) => (
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant={"outline"}
                                                className={cn(
                                                    "w-full justify-start text-left font-normal",
                                                    !field.value &&
                                                        "text-muted-foreground"
                                                )}
                                            >
                                                <CalendarIcon className='mr-2 h-4 w-4' />
                                                {field.value ? (
                                                    format(field.value, "PPP")
                                                ) : (
                                                    <span>Pick a date</span>
                                                )}
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className='w-auto p-0'>
                                            <Calendar
                                                mode='single'
                                                selected={field.value}
                                                onSelect={field.onChange}
                                                disabled={(date) =>
                                                    date <
                                                    new Date(
                                                        new Date().setHours(
                                                            0,
                                                            0,
                                                            0,
                                                            0
                                                        )
                                                    )
                                                }
                                                initialFocus
                                            />
                                        </PopoverContent>
                                    </Popover>
                                )}
                            />
                        </div>
                    )}
                    <DialogFooter>
                        <Button
                            variant='outline'
                            onClick={() => setOpenModalVip(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleConfirmVip}
                            disabled={loadingVip}
                        >
                            Confirm
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
