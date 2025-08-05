"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function NotFound() {
    const router = useRouter();

    return (
        <div className='from-background to-muted flex min-h-screen items-center justify-center bg-gradient-to-b'>
            <div className='px-4 text-center'>
                <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.5 }}
                >
                    <span className='from-primary to-primary/50 bg-gradient-to-r bg-clip-text text-[12rem] font-extrabold text-transparent'>
                        404
                    </span>
                </motion.div>

                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2, duration: 0.5 }}
                >
                    <h2 className='font-heading mb-4 text-3xl font-bold'>
                        Oops! Page Not Found
                    </h2>
                    <p className='text-muted-foreground mx-auto mb-8 max-w-md text-lg'>
                        The page you&apos;re looking for doesn&apos;t exist or
                        has been moved to a different location.
                    </p>
                </motion.div>

                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.4, duration: 0.5 }}
                    className='flex justify-center gap-4'
                >
                    <Button
                        onClick={() => router.back()}
                        variant='default'
                        size='lg'
                        className='min-w-[120px]'
                    >
                        Go Back
                    </Button>
                    <Button
                        onClick={() => router.push("/dashboard")}
                        variant='outline'
                        size='lg'
                        className='min-w-[120px]'
                    >
                        Dashboard
                    </Button>
                </motion.div>
            </div>
        </div>
    );
}
