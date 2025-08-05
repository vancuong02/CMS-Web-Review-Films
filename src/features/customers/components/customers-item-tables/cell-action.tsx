"use client";

import ProtectedRole from "@/components/ProtectedRole";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { PERMISSIONS } from "@/config/permissions";
import { ICustomer } from "@/types/customer.type";
import { Eye, MoreHorizontal } from "lucide-react";
import { useRouter } from "next/navigation";

interface CellActionProps {
    data: ICustomer;
    fetchData: () => Promise<void>;
}

export const CellAction: React.FC<CellActionProps> = ({ data }) => {
    const router = useRouter();

    const onView = () => {
        router.push(`/customers/${data.id}`);
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant='ghost' className='h-8 w-8 p-0'>
                    <span className='sr-only'>Open menu</span>
                    <MoreHorizontal className='h-4 w-4' />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <ProtectedRole id={PERMISSIONS.Customers.roles.detail}>
                    <DropdownMenuItem onClick={onView}>
                        <Eye className='mr-2 h-4 w-4' />
                        View Details
                    </DropdownMenuItem>
                </ProtectedRole>
            </DropdownMenuContent>
        </DropdownMenu>
    );
};
