"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectSeparator,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import { useDebounce } from "@/hooks/use-debounce";
import bannerService, { ISearchVideoFoBanner } from "@/services/banner.service";
import pageService from "@/services/page.service";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarIcon, CircleX, Save, Search, X } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
    Popover,
    PopoverContent,
    PopoverTrigger
} from "@/components/ui/popover";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Separator } from "@/components/ui/separator";
import { Heading } from "@/components/ui/heading";
import { ImageUpload } from "@/components/upload/image-upload";
import { BannerForm, bannerSchema } from "../schema";
import { STATUS } from "@/lib/static";
import { WebPageOption } from "@/types";
import Image from "next/image";

export default function UpdateBanner() {
    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        watch,
        trigger
    } = useForm<BannerForm>({
        resolver: zodResolver(bannerSchema)
    });

    const router = useRouter();
    const params = useParams();
    const bannerId = params.slug ? Number(params.slug) : null;
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [searchResults, setSearchResults] = useState<ISearchVideoFoBanner[]>(
        []
    );
    const [selectedVideo, setSelectedVideo] =
        useState<ISearchVideoFoBanner | null>(null);
    const [option, setOption] = useState<"redirect" | "video">("redirect");
    const [searchQuery, setSearchQuery] = useState("");
    const debouncedSearchQuery = useDebounce(searchQuery, 500);
    const [searching, setSearching] = useState(false);
    const [webPagesOptions, setWebPagesOptions] = useState<WebPageOption[]>([]);

    const fetchBannerDetail = useCallback(async () => {
        if (!bannerId) return;
        try {
            const banner = await bannerService.getBannerDetail(bannerId);

            if (banner) {
                setValue("imageUrl", banner.imageUrl);
                {
                    if (banner.redirectUrl) {
                        setOption("redirect");
                        setValue("optionType", "redirect");
                        setValue("redirectUrl", banner.redirectUrl);
                    }
                }
                {
                    if (banner.videoId || banner.title) {
                        setOption("video");
                        setValue("optionType", "video");
                        if (banner.videoId) {
                            setValue("videoId", banner.videoId);
                        }

                        // If banner has video info, create a video object and set it
                        if (banner.title && banner.moviePicture) {
                            const videoInfo: ISearchVideoFoBanner = {
                                videoId: banner.videoId || 0, // Use 0 if no videoId
                                title: banner.title,
                                moviePicture: banner.moviePicture
                            };
                            setSelectedVideo(videoInfo);
                            setSearchQuery(banner.title); // Fill title into search input
                        }
                    }
                }
                setValue("position", banner.position);
                setValue("order", banner.order);
                setValue("webPageId", banner.webPageId.id.toString());
                setValue("startDate", banner.startDate ?? "");
                setValue("endDate", banner.endDate ?? "");
                setValue("isActive", banner.isActive);
            }
        } catch (error) {
            toast.error("Failed to fetch banner details");
        }
    }, [bannerId, setValue]);

    const fetchWebPages = async () => {
        try {
            const data = await pageService.getAllPage();
            const options = data.map((page) => ({
                label: page.name,
                value: page.id.toString()
            }));
            setWebPagesOptions(options);
        } catch (error) {}
    };
    useEffect(() => {
        const init = async () => {
            await fetchWebPages();
            await fetchBannerDetail();
        };
        init();
    }, [fetchBannerDetail]);

    const onSubmit = async (data: BannerForm) => {
        if (!bannerId) return;
        setIsSubmitting(true);
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { optionType, ...dataRemaining } = data;
        try {
            const body = {
                ...dataRemaining,
                webPageId: Number(data.webPageId),
                redirectUrl: data.redirectUrl || "",
                videoId: data.videoId
            };

            await bannerService.updateBanner(bannerId, body);
            toast.success("Banner updated successfully");
            router.push("/system/banners");
        } catch (error) {
            toast.error("Failed to update banner");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSearchVideo = useCallback(async () => {
        if (debouncedSearchQuery.trim() === "") return;
        setSearchResults([]);
        setSearching(true);
        try {
            const res =
                await bannerService.searchVideoForBanner(debouncedSearchQuery);
            setSearchResults(res);
        } catch (error) {
        } finally {
            setSearching(false);
        }
    }, [debouncedSearchQuery]);

    useEffect(() => {
        if (debouncedSearchQuery.trim() !== "") {
            handleSearchVideo();
        } else {
            setSearchResults([]);
        }
    }, [handleSearchVideo, debouncedSearchQuery]);

    const handleSelectVideo = (video: ISearchVideoFoBanner) => {
        setSelectedVideo(video);
        setSearchResults([]);
        setSearchQuery("");
        setValue("videoId", video.videoId);
        trigger();
    };

    const handleClearSelectedVideo = () => {
        setSelectedVideo(null);
        setValue("videoId", undefined);
        trigger();
    };

    const handleOptionChange = (newOption: "redirect" | "video") => {
        setOption(newOption);
        setSearchResults([]);
        setSearchQuery("");
        setValue("optionType", newOption);
        // Không reset giá trị của videoId hay redirectUrl ở đây!
        setTimeout(() => {
            trigger(["videoId", "redirectUrl", "optionType"]);
        }, 0);
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className='w-full space-y-6'>
            <div className='space-y-2'>
                <Heading
                    title='Update Banner'
                    description='Update banner information'
                />
                <SelectSeparator />
            </div>
            <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
                <div className='space-y-4 rounded-lg border p-4 md:p-6'>
                    <h2 className='mb-2 text-lg font-semibold'>Media Files</h2>
                    <div className='space-y-2'>
                        <div className='flex w-fit items-center overflow-hidden rounded-md border text-sm'>
                            <label
                                onClick={() => handleOptionChange("redirect")}
                                className={`cursor-pointer p-2 px-4 ${option === "redirect" ? "bg-gray-300" : ""}`}
                            >
                                Redirect URL
                            </label>
                            <label
                                onClick={() => handleOptionChange("video")}
                                className={`cursor-pointer p-2 px-4 ${option === "video" ? "bg-gray-300" : ""}`}
                            >
                                Video
                            </label>
                        </div>

                        {option === "redirect" ? (
                            <div>
                                <Input
                                    {...register("redirectUrl")}
                                    placeholder='Enter redirect url'
                                />
                            </div>
                        ) : (
                            <div className='space-y-4'>
                                <div className='space-y-4'>
                                    {/* Hiển thị video đã chọn */}
                                    {selectedVideo ? (
                                        <div className='rounded-md border p-3'>
                                            <div className='flex items-center justify-between'>
                                                <div className='flex items-center gap-2'>
                                                    <Image
                                                        alt={
                                                            selectedVideo.title
                                                        }
                                                        width={300}
                                                        height={100}
                                                        src={
                                                            selectedVideo.moviePicture ||
                                                            "/images/empty-image.jpg"
                                                        }
                                                        className='h-16 w-auto rounded'
                                                    />
                                                    <p className='text-lg font-semibold'>
                                                        {selectedVideo.title}
                                                    </p>
                                                </div>

                                                <CircleX
                                                    className='cursor-pointer'
                                                    onClick={
                                                        handleClearSelectedVideo
                                                    }
                                                />
                                            </div>
                                        </div>
                                    ) : (
                                        <div className='relative'>
                                            {/* Thực hiện tìm kiếm tại đây */}
                                            <div className='mb-1 flex gap-2'>
                                                <div className='relative w-full'>
                                                    <Input
                                                        placeholder='Search by video name'
                                                        value={searchQuery}
                                                        onChange={(e) =>
                                                            setSearchQuery(
                                                                e.target.value
                                                            )
                                                        }
                                                        className='pr-8'
                                                    />
                                                    <div className='absolute inset-y-0 right-0 z-40 flex items-center pr-3'>
                                                        {searchResults.length >
                                                        0 ? (
                                                            <X
                                                                onClick={() => {
                                                                    setSearchQuery(
                                                                        ""
                                                                    );
                                                                }}
                                                                className='h-4 w-4 cursor-pointer text-gray-400'
                                                            />
                                                        ) : (
                                                            <Search className='pointer-events-none h-4 w-4 text-gray-400' />
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Hiển thị kết quả tìm kiếm */}
                                            {searchResults.length > 0 && (
                                                <div
                                                    className='bg-background dark:bg-background dark:border-border text-foreground dark:text-foreground absolute top-[25px] right-0 left-0 z-50 mt-4 space-y-2 rounded-md border p-2 shadow-xl'
                                                    style={{
                                                        maxHeight: "400px",
                                                        overflowY: "auto"
                                                    }}
                                                >
                                                    <h3 className='font-medium'>
                                                        Search results:
                                                    </h3>
                                                    <div className='space-y-1'>
                                                        {searchResults.map(
                                                            (video, index) => (
                                                                <div
                                                                    key={`${video.videoId}-${index}`}
                                                                    onClick={() =>
                                                                        handleSelectVideo(
                                                                            video
                                                                        )
                                                                    }
                                                                    className='flex cursor-pointer items-center gap-2 rounded p-1 hover:bg-gray-100 dark:hover:text-black'
                                                                >
                                                                    <Image
                                                                        alt={
                                                                            video.title
                                                                        }
                                                                        width={
                                                                            300
                                                                        }
                                                                        height={
                                                                            100
                                                                        }
                                                                        src={
                                                                            video.moviePicture ||
                                                                            "/images/empty-image.jpg"
                                                                        }
                                                                        className='h-12 w-auto rounded'
                                                                    />
                                                                    <p className=''>
                                                                        {
                                                                            video.title
                                                                        }
                                                                    </p>
                                                                </div>
                                                            )
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            {searching && (
                                                <div className='mt-4 flex items-center justify-center gap-2 text-sm text-gray-500'>
                                                    <div className='border-primary mb-2 h-4 w-4 animate-spin rounded-full border-2 border-t-transparent'></div>{" "}
                                                    <span> Searching...</span>
                                                </div>
                                            )}

                                            {searchResults.length === 0 &&
                                                !searching &&
                                                debouncedSearchQuery.trim() !==
                                                    "" && (
                                                    <div className='mt-2 text-sm text-gray-500'>
                                                        Không tìm thấy video nào
                                                        phù hợp.
                                                    </div>
                                                )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                    <Separator />
                    {/* Image */}
                    <div>
                        <p className='mb-1 text-[15px] text-gray-400'>Image</p>
                        <ImageUpload
                            trigger={trigger}
                            fieldName='imageUrl'
                            value={watch("imageUrl")}
                            setValue={setValue}
                            className='h-[150px] w-full sm:h-[200px]'
                            description='Banner image (16:9 ratio)'
                        />
                        <div className='text-muted-foreground mt-1 text-center text-sm'>
                            Recommended size: 1920x1080 pixels (16:9 ratio)
                        </div>
                        {errors.imageUrl && (
                            <span className='text-sm text-red-500'>
                                {errors.imageUrl?.message}
                            </span>
                        )}
                    </div>
                </div>

                <div className='space-y-4 rounded-lg border p-4 md:p-6'>
                    <h2 className='mb-2 text-lg font-semibold'>
                        Detail Banner
                    </h2>
                    <div className='grid grid-cols-1 gap-4 md:grid-cols-1'>
                        {/* <div className='space-y-1'>
                            <label className='text-[15px] text-gray-400'>
                                Position
                            </label>
                            <Input
                                className='w-full'
                                placeholder='Enter position'
                                {...register("position")}
                            />
                            {errors.position && (
                                <p className='text-sm text-red-600'>
                                    {errors.position.message}
                                </p>
                            )}
                        </div> */}
                        <div className='space-y-1'>
                            <label className='text-[15px] text-gray-400'>
                                Web Page
                            </label>

                            <Select
                                value={watch("webPageId")}
                                onValueChange={(value) =>
                                    setValue("webPageId", value)
                                }
                            >
                                <SelectTrigger className='w-full'>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {webPagesOptions.map((s) => (
                                        <SelectItem
                                            key={s.value}
                                            value={s.value}
                                        >
                                            {s.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                        <div className='space-y-1'>
                            <label className='text-[15px] text-gray-400'>
                                Order
                            </label>
                            <Input
                                placeholder='Enter order'
                                {...register("order", { valueAsNumber: true })}
                            />
                            {errors.order && (
                                <p className='text-sm text-red-600'>
                                    {errors.order.message}
                                </p>
                            )}
                        </div>

                        <div className='space-y-1'>
                            <label className='text-[15px] text-gray-400'>
                                Status
                            </label>
                            <Select
                                value={
                                    watch("isActive") ? "active" : "inactive"
                                }
                                onOpenChange={(isOpen) =>
                                    setValue("isActive", isOpen)
                                }
                            >
                                <SelectTrigger className='w-full'>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {STATUS.map((s) => (
                                        <SelectItem
                                            key={s.value}
                                            value={s.value}
                                        >
                                            {s.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                        <div>
                            <label className='text-[15px] text-gray-400'>
                                Start Date
                            </label>
                            <div className='relative'>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant='outline'
                                            className='w-full justify-start text-left font-normal'
                                        >
                                            <CalendarIcon className='mr-2 h-4 w-4' />
                                            {watch("startDate") ? (
                                                format(
                                                    new Date(
                                                        watch("startDate") || ""
                                                    ),
                                                    "PPP"
                                                )
                                            ) : (
                                                <span>Select start date</span>
                                            )}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent
                                        className='w-auto p-0'
                                        align='start'
                                    >
                                        <Calendar
                                            mode='single'
                                            selected={
                                                watch("startDate")
                                                    ? new Date(
                                                          watch("startDate") ||
                                                              ""
                                                      )
                                                    : undefined
                                            }
                                            onSelect={(date) => {
                                                if (date) {
                                                    setValue(
                                                        "startDate",
                                                        date.toISOString()
                                                    );
                                                }
                                            }}
                                            initialFocus
                                        />
                                        <div className='border-border border-t p-3'>
                                            <Input
                                                type='time'
                                                step='1'
                                                value={
                                                    watch("startDate")
                                                        ? format(
                                                              new Date(
                                                                  watch(
                                                                      "startDate"
                                                                  ) || ""
                                                              ),
                                                              "HH:mm:ss"
                                                          )
                                                        : ""
                                                }
                                                onChange={(e) => {
                                                    if (watch("startDate")) {
                                                        const [
                                                            hours,
                                                            minutes,
                                                            seconds
                                                        ] = e.target.value
                                                            .split(":")
                                                            .map(Number);
                                                        const date = new Date(
                                                            watch(
                                                                "startDate"
                                                            ) || ""
                                                        );
                                                        date.setHours(
                                                            hours || 0,
                                                            minutes || 0,
                                                            seconds || 0
                                                        );
                                                        setValue(
                                                            "startDate",
                                                            date.toISOString()
                                                        );
                                                    }
                                                }}
                                            />
                                        </div>
                                    </PopoverContent>
                                </Popover>
                            </div>
                            {errors.startDate && (
                                <p className='text-sm text-red-600'>
                                    {errors.startDate.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className='text-[15px] text-gray-400'>
                                End Date
                            </label>
                            <div className='relative'>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant='outline'
                                            className='w-full justify-start text-left font-normal'
                                        >
                                            <CalendarIcon className='mr-2 h-4 w-4' />
                                            {watch("endDate") ? (
                                                format(
                                                    new Date(
                                                        watch("endDate") || ""
                                                    ),
                                                    "PPP"
                                                )
                                            ) : (
                                                <span>Select end date</span>
                                            )}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent
                                        className='w-auto p-0'
                                        align='start'
                                    >
                                        <Calendar
                                            mode='single'
                                            selected={
                                                watch("endDate")
                                                    ? new Date(
                                                          watch("endDate") || ""
                                                      )
                                                    : undefined
                                            }
                                            onSelect={(date) => {
                                                if (date) {
                                                    setValue(
                                                        "endDate",
                                                        date.toISOString()
                                                    );
                                                }
                                            }}
                                            initialFocus
                                        />
                                        <div className='border-border border-t p-3'>
                                            <Input
                                                type='time'
                                                step='1'
                                                value={
                                                    watch("endDate")
                                                        ? format(
                                                              new Date(
                                                                  watch(
                                                                      "endDate"
                                                                  ) || ""
                                                              ),
                                                              "HH:mm:ss"
                                                          )
                                                        : ""
                                                }
                                                onChange={(e) => {
                                                    if (watch("endDate")) {
                                                        const [
                                                            hours,
                                                            minutes,
                                                            seconds
                                                        ] = e.target.value
                                                            .split(":")
                                                            .map(Number);
                                                        const date = new Date(
                                                            watch("endDate") ||
                                                                ""
                                                        );
                                                        date.setHours(
                                                            hours || 0,
                                                            minutes || 0,
                                                            seconds || 0
                                                        );
                                                        setValue(
                                                            "endDate",
                                                            date.toISOString()
                                                        );
                                                    }
                                                }}
                                            />
                                        </div>
                                    </PopoverContent>
                                </Popover>
                            </div>
                            {errors.endDate && (
                                <p className='text-sm text-red-600'>
                                    {errors.endDate.message}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
            <div className='mb-4 flex justify-end gap-2'>
                <Button
                    variant='outline'
                    disabled={isSubmitting}
                    className='w-fit px-8 py-5'
                    onClick={() => router.push("/system/banners")}
                >
                    <X className='mr-2 h-4 w-4' />
                    Cancel
                </Button>
                <Button
                    type='submit'
                    disabled={isSubmitting}
                    className='w-fit px-8 py-5'
                >
                    <Save className='mr-2 h-4 w-4' />
                    Save
                </Button>
            </div>
        </form>
    );
}
