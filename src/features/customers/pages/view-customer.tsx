"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import customerService from "@/services/customer.service";
import { ICustomer } from "@/types/customer.type";
import Image from "next/image";
import {
    ArrowLeft,
    Phone,
    User,
    MessageCircle,
    Heart,
    CreditCard,
    Gift,
    RotateCcw,
    Code,
    HandHeart,
    MessageSquareMore,
    Star
} from "lucide-react";

import {
    CustomerInfoTab,
    CustomerCommentsTab,
    CustomerFavoritesTab,
    CustomerTransactionsTab,
    CustomerRewardsTab,
    CustomerSpinsTab,
    CustomerCodesTab
} from "@/features/customers/components/customer-tabs";
import CustomerSmsTab from "../components/customer-tabs/customer-sms-tab";
import CustomerLoyaltyTab from "../components/customer-tabs/customer-loyalty-tab";
import CustomerRateTab from "../components/customer-tabs/customer-rate-tab";
import ProtectedRole from "@/components/ProtectedRole";
import { PERMISSIONS } from "@/config/permissions";

export default function ViewCustomerPage() {
    const params = useParams();
    const id = params.id as string;
    const [customer, setCustomer] = useState<ICustomer | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const router = useRouter();
    const searchParams = useSearchParams();
    const tab = searchParams.get("tab") || "info";

    const handleTabChange = (value: string) => {
        const newParams = new URLSearchParams();
        newParams.set("tab", value);
        router.push(`?${newParams.toString()}`);
    };

    useEffect(() => {
        const fetchCustomer = async () => {
            try {
                setIsLoading(true);
                const data = await customerService.getCustomerById(Number(id));
                setCustomer(data);
            } catch (error: any) {
                toast.error("Failed to load customer details");
                router.push("/customers");
            } finally {
                setIsLoading(false);
            }
        };

        if (id) {
            fetchCustomer();
        }
    }, [id, router]);

    if (isLoading) {
        return (
            <div className='flex h-48 items-center justify-center rounded-lg p-6'>
                <div>Loading customer details...</div>
            </div>
        );
    }

    if (!customer) {
        return (
            <div className='flex h-48 items-center justify-center rounded-lg p-6'>
                <div>Customer not found</div>
            </div>
        );
    }

    return (
        <div className='space-y-4 rounded-lg p-4'>
            {/* Compact Header */}
            <div className='flex items-center justify-between'>
                <div className='flex items-center gap-4'>
                    <Button
                        variant='ghost'
                        size='sm'
                        onClick={() => router.push("/customers")}
                        className='text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    >
                        <ArrowLeft className='mr-1 h-4 w-4' />
                        Back
                    </Button>

                    {/* Customer Info Compact */}
                    <div className='flex items-center gap-3'>
                        {customer.avatar ? (
                            <Image
                                src={customer.avatar}
                                alt={customer.username}
                                width={40}
                                height={40}
                                className='h-10 w-10 rounded-full object-cover'
                            />
                        ) : (
                            <div className='flex h-10 w-10 items-center justify-center rounded-full border border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-100'>
                                <User className='h-5 w-5 text-blue-600' />
                            </div>
                        )}
                        <div>
                            <div className='flex items-center gap-2'>
                                <h1 className='text-lg font-semibold'>
                                    {customer.username}
                                </h1>
                                <Badge
                                    variant={
                                        customer.status === "ACTIVE"
                                            ? "success"
                                            : "destructive"
                                    }
                                    className='px-2 py-0.5 text-xs'
                                >
                                    {customer.status === "ACTIVE"
                                        ? "Active"
                                        : "Inactive"}
                                </Badge>
                            </div>
                            <div className='flex items-center gap-2 text-xs text-gray-500'>
                                <Phone className='h-3 w-3' />
                                <span>{customer.phoneNumber}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Compact Tabs */}
            <Tabs
                value={tab}
                onValueChange={handleTabChange}
                className='w-full'
            >
                <TabsList
                    className='scrollbar-hide flex min-h-[50px] w-full gap-1 overflow-x-auto rounded-lg p-1 shadow-sm'
                    style={{ scrollbarWidth: "none" }}
                >
                    <TabsTrigger
                        value='info'
                        className='flex min-w-[56px] flex-col items-center gap-0.5 rounded-md px-2 py-1 text-[11px] transition data-[state=active]:border data-[state=active]:border-gray-200 data-[state=active]:bg-white data-[state=active]:shadow'
                    >
                        <User className='h-4 w-4' />
                        <span className='hidden sm:inline'>Info</span>
                    </TabsTrigger>
                    <TabsTrigger
                        value='comments'
                        className='flex min-w-[56px] flex-col items-center gap-0.5 rounded-md px-2 py-1 text-[11px] transition data-[state=active]:border data-[state=active]:border-gray-200 data-[state=active]:bg-white data-[state=active]:shadow'
                    >
                        <MessageSquareMore className='h-4 w-4' />
                        <span className='hidden sm:inline'>Comments</span>
                    </TabsTrigger>
                    <TabsTrigger
                        value='rate'
                        className='flex min-w-[56px] flex-col items-center gap-0.5 rounded-md px-2 py-1 text-[11px] transition data-[state=active]:border data-[state=active]:border-gray-200 data-[state=active]:bg-white data-[state=active]:shadow'
                    >
                        <Star className='h-4 w-4' />
                        <span className='hidden sm:inline'>Rate</span>
                    </TabsTrigger>
                    <TabsTrigger
                        value='favorites'
                        className='flex min-w-[56px] flex-col items-center gap-0.5 rounded-md px-2 py-1 text-[11px] transition data-[state=active]:border data-[state=active]:border-gray-200 data-[state=active]:bg-white data-[state=active]:shadow'
                    >
                        <Heart className='h-4 w-4' />
                        <span className='hidden sm:inline'>Favorites</span>
                    </TabsTrigger>
                    <TabsTrigger
                        value='transactions'
                        className='flex min-w-[56px] flex-col items-center gap-0.5 rounded-md px-2 py-1 text-[11px] transition data-[state=active]:border data-[state=active]:border-gray-200 data-[state=active]:bg-white data-[state=active]:shadow'
                    >
                        <CreditCard className='h-4 w-4' />
                        <span className='hidden sm:inline'>Transactions</span>
                    </TabsTrigger>
                    <TabsTrigger
                        value='rewards'
                        className='flex min-w-[56px] flex-col items-center gap-0.5 rounded-md px-2 py-1 text-[11px] transition data-[state=active]:border data-[state=active]:border-gray-200 data-[state=active]:bg-white data-[state=active]:shadow'
                    >
                        <Gift className='h-4 w-4' />
                        <span className='hidden sm:inline'>Rewards</span>
                    </TabsTrigger>
                    <TabsTrigger
                        value='spins'
                        className='flex min-w-[56px] flex-col items-center gap-0.5 rounded-md px-2 py-1 text-[11px] transition data-[state=active]:border data-[state=active]:border-gray-200 data-[state=active]:bg-white data-[state=active]:shadow'
                    >
                        <RotateCcw className='h-4 w-4' />
                        <span className='hidden sm:inline'>Spins</span>
                    </TabsTrigger>
                    <TabsTrigger
                        value='codes'
                        className='flex min-w-[56px] flex-col items-center gap-0.5 rounded-md px-2 py-1 text-[11px] transition data-[state=active]:border data-[state=active]:border-gray-200 data-[state=active]:bg-white data-[state=active]:shadow'
                    >
                        <Code className='h-4 w-4' />
                        <span className='hidden sm:inline'>Codes</span>
                    </TabsTrigger>
                    <TabsTrigger
                        value='sms'
                        className='flex min-w-[56px] flex-col items-center gap-0.5 rounded-md px-2 py-1 text-[11px] transition data-[state=active]:border data-[state=active]:border-gray-200 data-[state=active]:bg-white data-[state=active]:shadow'
                    >
                        <MessageCircle className='h-4 w-4' />
                        <span className='hidden sm:inline'>SMS</span>
                    </TabsTrigger>
                    <TabsTrigger
                        value='loyalty'
                        className='flex min-w-[56px] flex-col items-center gap-0.5 rounded-md px-2 py-1 text-[11px] transition data-[state=active]:border data-[state=active]:border-gray-200 data-[state=active]:bg-white data-[state=active]:shadow'
                    >
                        <HandHeart className='h-4 w-4' />
                        <span className='hidden sm:inline'>Loyalty</span>
                    </TabsTrigger>
                </TabsList>

                <div className='mt-4'>
                    <TabsContent value='info' className='m-0'>
                        <ProtectedRole
                            id={PERMISSIONS.Customers.roles.customerInfo}
                        >
                            <CustomerInfoTab customer={customer} />
                        </ProtectedRole>
                    </TabsContent>

                    <TabsContent value='comments' className='m-0 min-h-[600px]'>
                        <ProtectedRole
                            id={PERMISSIONS.Customers.roles.customerComment}
                        >
                            <CustomerCommentsTab
                                customerId={customer.id}
                                isActive={tab === "comments"}
                            />
                        </ProtectedRole>
                    </TabsContent>

                    <TabsContent value='rate' className='m-0'>
                        <ProtectedRole
                            id={PERMISSIONS.Customers.roles.customerRate}
                        >
                            <CustomerRateTab
                                customerId={customer.id}
                                isActive={tab === "rate"}
                            />
                        </ProtectedRole>
                    </TabsContent>

                    <TabsContent value='favorites' className='m-0'>
                        <ProtectedRole
                            id={PERMISSIONS.Customers.roles.customerFavorites}
                        >
                            <CustomerFavoritesTab
                                customerId={customer.id}
                                isActive={tab === "favorites"}
                            />
                        </ProtectedRole>
                    </TabsContent>

                    <TabsContent value='transactions' className='m-0'>
                        <ProtectedRole
                            id={
                                PERMISSIONS.Customers.roles.customerTransactions
                            }
                        >
                            <CustomerTransactionsTab
                                customerId={customer.id}
                                isActive={tab === "transactions"}
                            />
                        </ProtectedRole>
                    </TabsContent>

                    <TabsContent value='rewards' className='m-0'>
                        <CustomerRewardsTab
                            customerId={customer.id}
                            isActive={tab === "rewards"}
                        />
                    </TabsContent>

                    <TabsContent value='spins' className='m-0'>
                        <ProtectedRole
                            id={PERMISSIONS.Customers.roles.customerSpinHistory}
                        >
                            <CustomerSpinsTab
                                customerId={customer.id}
                                isActive={tab === "spins"}
                            />
                        </ProtectedRole>
                    </TabsContent>

                    <TabsContent value='codes' className='m-0'>
                        <ProtectedRole
                            id={PERMISSIONS.Customers.roles.customerCodes}
                        >
                            <CustomerCodesTab
                                customerId={customer.id}
                                isActive={tab === "codes"}
                            />
                        </ProtectedRole>
                    </TabsContent>
                    <TabsContent value='sms' className='m-0'>
                        <ProtectedRole
                            id={PERMISSIONS.Customers.roles.customerSms}
                        >
                            <CustomerSmsTab
                                customerId={customer.id}
                                isActive={tab === "sms"}
                            />
                        </ProtectedRole>
                    </TabsContent>
                    <TabsContent value='loyalty' className='m-0'>
                        <ProtectedRole
                            id={
                                PERMISSIONS.Customers.roles
                                    .customerLoyaltyHistory
                            }
                        >
                            <CustomerLoyaltyTab
                                customerId={customer.id}
                                isActive={tab === "loyalty"}
                            />
                        </ProtectedRole>
                    </TabsContent>
                </div>
            </Tabs>
        </div>
    );
}
