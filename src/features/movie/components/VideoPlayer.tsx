import { useEffect, useRef } from "react";
import videojs from "video.js";
import "video.js/dist/video-js.css";

interface VideoPlayerProps {
    linkEmbed: string;
}

export default function VideoPlayer({ linkEmbed }: VideoPlayerProps) {
    const videoRef = useRef<HTMLDivElement>(null);
    const playerRef = useRef<any>(null);

    const isDirectVideo = (url: string) => {
        return (
            url.endsWith(".mp4") ||
            url.endsWith(".m3u8") ||
            url.includes(".m3u8")
        );
    };

    useEffect(() => {
        if (!linkEmbed || !videoRef.current || !isDirectVideo(linkEmbed))
            return;

        // Clear container trước khi tạo mới
        videoRef.current.innerHTML = "";

        // Khởi tạo Video.js player
        const videoElement = document.createElement("video");
        videoElement.className = "video-js vjs-default-skin";
        videoElement.setAttribute("preload", "auto");
        videoElement.setAttribute("data-setup", "{}");

        // Set explicit dimensions cho video element
        videoElement.style.width = "100%";
        videoElement.style.height = "100%";

        videoRef.current.appendChild(videoElement);

        const player = videojs(videoElement, {
            controls: true,
            responsive: true,
            fluid: false, // Tắt fluid để control height chính xác hơn
            fill: true, // Sử dụng fill thay vì fluid
            playbackRates: [0.5, 1, 1.25, 1.5, 2],
            html5: {
                vhs: {
                    overrideNative: true,
                    enableLowInitialPlaylist: true,
                    smoothQualityChange: true,
                    useBandwidthFromLocalStorage: true
                },
                nativeAudioTracks: false,
                nativeVideoTracks: false
            },
            sources: [
                {
                    src: linkEmbed,
                    type: linkEmbed.includes(".m3u8")
                        ? "application/x-mpegURL"
                        : "video/mp4"
                }
            ]
        });

        playerRef.current = player;

        player.ready(() => {
            console.log("Video.js player is ready");

            // Force resize sau khi player ready
            player.dimensions(
                videoRef.current?.clientWidth || 0,
                videoRef.current?.clientHeight || 0
            );
        });

        player.on("error", (error: any) => {
            console.error("Video.js error:", error);
        });

        // Handle window resize
        const handleResize = () => {
            if (playerRef.current && videoRef.current) {
                playerRef.current.dimensions(
                    videoRef.current.clientWidth,
                    videoRef.current.clientHeight
                );
            }
        };

        window.addEventListener("resize", handleResize);

        return () => {
            window.removeEventListener("resize", handleResize);
            if (playerRef.current && !playerRef.current.isDisposed()) {
                playerRef.current.dispose();
                playerRef.current = null;
            }
        };
    }, [linkEmbed]);

    if (!linkEmbed) {
        return (
            <div className='relative w-full'>
                <div className='flex h-[70vh] w-full flex-col items-center justify-center overflow-hidden rounded-2xl bg-black/40 backdrop-blur-md'>
                    <div className='from-primary/10 absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] via-transparent to-transparent'></div>
                    <div className='relative z-10 flex flex-col items-center'>
                        <div className='bg-primary/10 mb-8 flex h-32 w-32 items-center justify-center rounded-full'>
                            <svg
                                className='text-primary h-16 w-16'
                                fill='none'
                                stroke='currentColor'
                                viewBox='0 0 24 24'
                            >
                                <path
                                    strokeLinecap='round'
                                    strokeLinejoin='round'
                                    strokeWidth={1.5}
                                    d='M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z'
                                />
                            </svg>
                        </div>
                        <h3 className='mb-3 text-3xl font-light text-white'>
                            Video Unavailable
                        </h3>
                        <p className='text-primary/70 text-lg font-light tracking-wide'>
                            This content is currently not accessible
                        </p>
                    </div>
                    <div className='via-primary/50 absolute right-0 bottom-0 left-0 h-1 bg-gradient-to-r from-transparent to-transparent'></div>
                </div>
            </div>
        );
    }

    if (isDirectVideo(linkEmbed)) {
        return (
            <div className='relative aspect-video h-full max-h-[60vh] w-full'>
                <div
                    ref={videoRef}
                    className='video-container relative aspect-video h-full max-h-[60vh] w-full overflow-hidden rounded-lg bg-black'
                />
            </div>
        );
    }

    return (
        <div className='relative aspect-video h-full max-h-[60vh] w-full'>
            <div className='relative h-full w-full'>
                <iframe
                    src={linkEmbed}
                    width='100%'
                    height='100%'
                    allowFullScreen
                    className='aspect-video h-full max-h-[60vh] w-full rounded-lg border-none'
                />
            </div>
        </div>
    );
}
