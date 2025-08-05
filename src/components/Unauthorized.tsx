"use client";

import { useRouter } from "next/navigation";
import { Shield, ArrowLeft, Home } from "lucide-react";
import { Button } from "./ui/button";

export default function Unauthorized() {
    const router = useRouter();

    const handleGoBack = () => {
        router.back();
    };

    const handleGoHome = () => {
        router.push("/");
    };

    return (
        <div className='flex h-full w-full items-center justify-center'>
            <div className='mx-4 w-full max-w-md text-center'>
                {/* Icon */}
                <div className='mb-8'>
                    <Shield className='mx-auto h-24 w-24 text-red-500' />
                </div>

                {/* Title */}
                <h1 className='mb-4 text-4xl font-bold'>403</h1>

                {/* Subtitle */}
                <h2 className='mb-4 text-2xl font-semibold'>
                    Unauthorized Access
                </h2>

                {/* Description */}
                <p className='mb-8 leading-relaxed'>
                    You are not authorized to access this page. Please contact
                    the administrator to get access.
                </p>

                {/* Action buttons */}
                <div className='flex flex-col justify-center gap-4 sm:flex-row'>
                    <Button
                        onClick={handleGoBack}
                        variant='outline'
                        className=''
                    >
                        <ArrowLeft className='h-4 w-4' />
                        Back
                    </Button>

                    <Button onClick={handleGoHome} className=''>
                        <Home className='h-4 w-4' />
                        Home
                    </Button>
                </div>

                {/* Additional info */}
                <div className='mt-8 rounded-lg border border-yellow-200 bg-yellow-50 p-4 dark:border-yellow-400 dark:bg-yellow-900'>
                    <p className='text-sm text-yellow-800 dark:text-yellow-200'>
                        <strong>Error code:</strong> PERMISSION_DENIED
                        <br />
                        <strong>Time:</strong>{" "}
                        {new Date().toLocaleString("vi-VN")}
                    </p>
                </div>
            </div>
        </div>
    );
}
