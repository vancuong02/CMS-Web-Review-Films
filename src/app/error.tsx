"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AlertCircle, Home, RefreshCw } from "lucide-react";

export default function Error({
    error,
    reset
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    const router = useRouter();

    return (
        <div className='from-background via-background/95 to-muted/50 relative flex min-h-screen items-center justify-center bg-gradient-to-br'>
            <div className='bg-grid-white/10 absolute inset-0 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]' />

            <div className='relative px-4 py-12 text-center'>
                <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    className='mb-8'
                >
                    <div className='relative mx-auto h-32 w-32'>
                        <div className='bg-destructive/20 absolute inset-0 rounded-full blur-xl' />
                        <div className='bg-destructive/10 border-destructive/20 relative flex h-full w-full items-center justify-center rounded-full border backdrop-blur-sm'>
                            <AlertCircle className='text-destructive h-16 w-16' />
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2, duration: 0.5 }}
                >
                    <h2 className='font-heading from-foreground to-foreground/70 mb-4 bg-gradient-to-r bg-clip-text text-4xl font-bold text-transparent'>
                        Oops! Something went wrong
                    </h2>
                    <p className='text-muted-foreground mx-auto mb-8 max-w-md text-lg'>
                        {error.message ||
                            "We're sorry, but something went wrong. Please try again later."}
                    </p>
                </motion.div>

                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.4, duration: 0.5 }}
                    className='flex justify-center gap-4'
                >
                    <Button
                        onClick={() => reset()}
                        variant='default'
                        size='lg'
                        className='min-w-[140px] gap-2'
                    >
                        <RefreshCw className='h-4 w-4' />
                        Try Again
                    </Button>
                    <Button
                        onClick={() => router.push("/dashboard")}
                        variant='outline'
                        size='lg'
                        className='min-w-[140px] gap-2'
                    >
                        <Home className='h-4 w-4' />
                        Dashboard
                    </Button>
                </motion.div>
            </div>
        </div>
    );
}
