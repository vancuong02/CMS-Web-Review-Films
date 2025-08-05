"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

interface HeadingProps {
    title: string;
    description: string;
    back?: boolean;
    backUrl?: string;
}

export const Heading: React.FC<HeadingProps> = ({
    title,
    description,
    back = true,
    backUrl
}) => {
    const router = useRouter();
    return (
        <div className='flex items-center gap-4'>
            {back && (
                <ArrowLeft
                    className='cursor-pointer'
                    onClick={() =>
                        backUrl ? router.push(backUrl) : router.back()
                    }
                />
            )}
            <div className=''>
                <h2 className='text-[28px] font-bold tracking-tight'>
                    {title}
                </h2>
                <p className='text-muted-foreground text-sm'>{description}</p>
            </div>
        </div>
    );
};
