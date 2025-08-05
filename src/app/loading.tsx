import { cn } from "@/lib/utils";

export default function Loading() {
    return (
        <div className='bg-background flex h-screen w-full items-center justify-center'>
            <div className='relative flex flex-col items-center gap-4'>
                {/* Animated circles */}
                <div className='relative h-16 w-16'>
                    <div className='border-primary/20 absolute inset-0 animate-[spin_3s_linear_infinite] rounded-full border-4'></div>
                    <div className='border-t-primary absolute inset-0 animate-[spin_2s_linear_infinite] rounded-full border-4'></div>
                    <div className='border-r-primary/50 absolute inset-0 animate-[spin_1s_linear_infinite] rounded-full border-4'></div>
                </div>

                {/* Loading text with animation */}
                <div className='flex items-center gap-2'>
                    <span className='text-primary text-lg font-medium'>
                        Loading
                    </span>
                    <div className='flex gap-1'>
                        {[0, 1, 2].map((i) => (
                            <div
                                key={i}
                                className={cn(
                                    "bg-primary h-2 w-2 rounded-full",
                                    "animate-[bounce_1s_infinite]",
                                    "animation-delay-[var(--delay)]"
                                )}
                                style={
                                    {
                                        "--delay": `${i * 0.2}s`
                                    } as React.CSSProperties
                                }
                            />
                        ))}
                    </div>
                </div>

                {/* Subtle background animation */}
                <div className='bg-primary/5 absolute -inset-4 -z-10 animate-pulse rounded-full blur-2xl' />
            </div>
        </div>
    );
}
