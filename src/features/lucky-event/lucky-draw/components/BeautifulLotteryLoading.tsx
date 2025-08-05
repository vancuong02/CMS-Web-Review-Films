import { Target, Sparkles } from "lucide-react";

export default function BeautifulLotteryLoading() {
    return (
        <div className='fixed inset-0 z-50 flex h-screen items-center justify-center backdrop-blur-md'>
            {/* Floating sparkles */}
            <div className='absolute inset-0 overflow-hidden'>
                <div className='absolute top-20 left-20 animate-pulse'>
                    <Sparkles className='h-4 w-4 text-yellow-300/60' />
                </div>
                <div
                    className='absolute top-32 right-32 animate-pulse'
                    style={{ animationDelay: "0.5s" }}
                >
                    <Sparkles className='h-3 w-3 text-pink-300/60' />
                </div>
                <div
                    className='absolute bottom-24 left-40 animate-pulse'
                    style={{ animationDelay: "1s" }}
                >
                    <Sparkles className='h-4 w-4 text-blue-300/60' />
                </div>
                <div
                    className='absolute right-20 bottom-40 animate-pulse'
                    style={{ animationDelay: "1.5s" }}
                >
                    <Sparkles className='h-3 w-3 text-purple-300/60' />
                </div>
            </div>

            {/* Main Container */}
            <div className='relative overflow-hidden rounded-2xl border border-white/20 bg-white/90 p-10 text-center shadow-2xl backdrop-blur-sm dark:border-gray-700/30 dark:bg-gray-900/90'>
                {/* Corner accents */}
                <div className='absolute top-3 left-3 h-2 w-2 animate-ping rounded-full bg-yellow-400'></div>
                <div
                    className='absolute top-3 right-3 h-2 w-2 animate-ping rounded-full bg-pink-400'
                    style={{ animationDelay: "0.7s" }}
                ></div>
                <div
                    className='absolute bottom-3 left-3 h-2 w-2 animate-ping rounded-full bg-blue-400'
                    style={{ animationDelay: "1.4s" }}
                ></div>
                <div
                    className='absolute right-3 bottom-3 h-2 w-2 animate-ping rounded-full bg-purple-400'
                    style={{ animationDelay: "2.1s" }}
                ></div>

                {/* Main spinning wheel */}
                <div className='relative mb-8 flex justify-center'>
                    <div className='relative h-32 w-32'>
                        {/* Outer ring with dots */}
                        <div
                            className='absolute inset-0 animate-spin rounded-full border-4 border-purple-200 dark:border-purple-700'
                            style={{ animationDuration: "3s" }}
                        >
                            {[0, 1, 2, 3, 4, 5].map((i) => (
                                <div
                                    key={i}
                                    className='absolute h-2 w-2 rounded-full bg-gradient-to-r from-purple-500 to-pink-500'
                                    style={{
                                        top: "50%",
                                        left: "50%",
                                        transform: `translate(-50%, -50%) rotate(${i * 60}deg) translateY(-58px)`
                                    }}
                                />
                            ))}
                        </div>

                        {/* Middle ring */}
                        <div
                            className='absolute inset-3 animate-spin rounded-full bg-gradient-to-r from-purple-400 to-pink-400 shadow-lg'
                            style={{
                                animationDuration: "2s",
                                animationDirection: "reverse"
                            }}
                        ></div>

                        {/* Inner circle */}
                        <div className='absolute inset-6 flex items-center justify-center rounded-full bg-white shadow-inner dark:bg-gray-800'>
                            <div className='rounded-full bg-gradient-to-r from-purple-500 to-pink-500 p-2 shadow-lg'>
                                <Target className='h-6 w-6 animate-pulse text-white' />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Text with subtle animation */}
                <div className='mb-6'>
                    <h3 className='mb-3 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-2xl font-bold text-transparent dark:from-purple-400 dark:to-pink-400'>
                        Drawing Lucky Winners
                    </h3>
                    <p className='animate-pulse text-lg font-medium text-gray-700 dark:text-gray-200'>
                        ✨ Good luck everyone! ✨
                    </p>
                </div>

                {/* Enhanced progress bar */}
                <div className='relative'>
                    <div className='h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700'>
                        <div className='h-full animate-pulse rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 shadow-sm'></div>
                    </div>

                    {/* Subtle glow */}
                    <div className='absolute inset-0 h-2 rounded-full bg-gradient-to-r from-purple-400/30 to-pink-400/30 blur-sm'></div>
                </div>

                <p className='mt-3 text-sm text-gray-500 dark:text-gray-400'>
                    Please wait...
                </p>
            </div>
        </div>
    );
}
