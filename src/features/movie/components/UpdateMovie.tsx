/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { toast } from "sonner";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger
} from "@/components/ui/alert-dialog";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { CalendarIcon, Loader2 } from "lucide-react";
import {
    Popover,
    PopoverContent,
    PopoverTrigger
} from "@/components/ui/popover";
import { useCallback, useEffect, useState, useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useParams, useRouter, useSearchParams } from "next/navigation";

import { Lang } from "@/types";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Heading } from "@/components/ui/heading";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import categoryService from "@/services/category.service";
import { MovieForm, movieSchema } from "../schema";
import { ImageUpload } from "@/components/upload/image-upload";
import movieService, {
    ICountry,
    TMovieEpisode
} from "@/services/movie.service";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import { BadgePlus, Pencil, Save, X } from "lucide-react";
import { TreeNode, TreeSelect } from "@/components/ui/tree-select";
import { Badge } from "@/components/ui/badge";
import EpisodeSingleDialog from "./EpisodeSingleDialog";
import { Editor } from "@/components/ui/editor";

export default function UpdateMovie() {
    const {
        control,
        handleSubmit,
        formState: { errors },
        setValue,
        watch,
        trigger
    } = useForm<MovieForm>({
        resolver: zodResolver(movieSchema),
        defaultValues: {
            name: { en: "", my: "" },
            description: { en: "", my: "" },
            thumbnailUrl: "",
            backdrop: "",
            slug: "",
            isSeries: false,
            isPremium: false,
            viewCount: 0,
            // categories: [],
            genres: "",
            // episodes: [],
            status: "unPublished",
            production_countries: "Other",
            // cast: "",
            // director: "",
            releaseDate: "",
            publishedAt: ""
        }
    });

    const router = useRouter();
    const params = useParams();
    const movieId = params?.slug;
    const [tmdnMovie, setTmdbMovie] = useState<number | null>(null);
    const [lang, setLang] = useState<Lang>("en");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [countries, setCountries] = useState<ICountry[]>([]);
    const [categories, setCategories] = useState<TreeNode[]>([]);
    const searchParams = useSearchParams();
    const isEpisode = searchParams.get("episode") === "true";
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [indexEpisodeEditor, setIndexEpisodeEditor] = useState<number | null>(
        null
    );
    const [episodeEditor, setEpisodeEditor] = useState<TMovieEpisode | null>(
        null
    );
    const [episodes, setEpisodes] = useState<TMovieEpisode[]>([]);

    useEffect(() => {
        const fetchCategories = async () => {
            const params = {
                pageSize: 100,
                pageIndex: 0
            };
            const categories = await categoryService.getCategoryTree(params);

            const newData = categories.data.map((item) => ({
                id: String(item.id),
                code: item.code,
                label:
                    item.translations.find((item) => item.langCode === "en")
                        ?.name || "",
                children: item.list
                    ? item.list.map((child) => ({
                          id: String(child.id),
                          code: child.code,
                          label:
                              child.translations.find(
                                  (item) => item.langCode === "en"
                              )?.name || ""
                      }))
                    : []
            }));
            setCategories(newData);
        };
        const fetchCountries = async () => {
            const response = await movieService.getCountries();
            setCountries(response);
        };

        Promise.all([fetchCategories(), fetchCountries()]);
    }, []);

    const fetchMovieDetails = useCallback(async () => {
        if (!movieId) return;
        setIsSubmitting(true);

        try {
            const res = await movieService.getMovieDetail(Number(movieId));
            const additionInformation = JSON.parse(res.additionInformation);
            console.log("1. additionInformation", additionInformation);

            setEpisodes([...res.episodes].sort((a, b) => b.id - a.id));
            setTmdbMovie(res.tmdbMovieId);
            setValue("name", {
                en:
                    res.translations.find((t) => t.languageCode === "en")
                        ?.title || "",
                my:
                    res.translations.find((t) => t.languageCode === "my")
                        ?.title || ""
            });
            setValue("description", {
                en:
                    res.translations.find((t) => t.languageCode === "en")
                        ?.description || "",
                my:
                    res.translations.find((t) => t.languageCode === "my")
                        ?.description || ""
            });
            setValue("thumbnailUrl", res.thumbnailUrl);
            setValue("backdrop", res.backdrop);
            setValue("slug", res.slug ?? "");
            setValue("isSeries", res.isSeries);
            setValue("isPremium", res.isPremium);
            setValue("status", res.status);
            setValue("viewCount", res.viewCount);
            setValue(
                "genres",
                Array.isArray(additionInformation?.genres)
                    ? additionInformation.genres
                          .map((genre: { name: string }) => genre.name || "")
                          .filter(Boolean)
                          .join(", ")
                    : typeof additionInformation?.genres === "string"
                      ? additionInformation.genres
                      : ""
            );
            setValue(
                "categories",
                res.categories.map((c) => String(c.id))
            );
            setValue("cast", additionInformation.casts);
            setValue(
                "director",
                additionInformation.credits?.directors[0]?.name || ""
            );
            setValue(
                "production_countries",
                additionInformation.production_countries[0].name
            );
            setValue("releaseDate", res?.releaseDate ?? "");
            console.log("res.publishedAt", res.publishedAt);

            setValue(
                "publishedAt",
                res?.publishedAt ? unformatPublishedAt(res.publishedAt) : ""
            );
        } catch (error) {
            console.log("error", error);
        } finally {
            setIsSubmitting(false);
        }
    }, [movieId, setValue]);

    useEffect(() => {
        fetchMovieDetails();
    }, [fetchMovieDetails]);

    const formatPublishedAt = (date: string) => {
        return date ? `${date}T00:00:00` : undefined;
    };

    const unformatPublishedAt = (date: string) => {
        return date ? date.split("T")[0] : undefined;
    };

    const onSubmit = async (data: MovieForm) => {
        setIsSubmitting(true);
        const {
            name,
            cast,
            genres,
            director,
            description,
            production_countries,
            ...dataFilter
        } = data;
        try {
            const newData = {
                ...dataFilter,
                categories: data.categories
                    ? data.categories.map((id) => ({
                          categoryId: parseInt(id, 10),
                          isPrimary: true
                      }))
                    : [],
                translations: [
                    {
                        languageCode: "en",
                        title: data.name.en,
                        description: data.description.en
                    },
                    {
                        languageCode: "my",
                        title: data.name.my,
                        description: data.description.my
                    }
                ],
                additionInformation: JSON.stringify({
                    production_countries: [
                        {
                            name: production_countries
                        }
                    ],
                    credits: {
                        directors: [{ name: data.director }]
                    },
                    casts: data.cast,
                    genres: data.genres
                }),
                productionCountriesId:
                    countries.find((item) => item.code === production_countries)
                        ?.id || 170,
                releaseDate: data.releaseDate,
                publishedAt:
                    data.status === "published"
                        ? data.publishedAt
                            ? formatPublishedAt(data.publishedAt)
                            : undefined
                        : undefined
            };

            await movieService.updateMovie(Number(movieId), newData);
            toast.success("Movie updated successfully");
            router.push("/movie-management");
        } catch (error) {
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRemoveEpisode = async (episodeId: number) => {
        try {
            setIsDeleting(true);
            await movieService.deteleEpisode(episodeId);
            toast.success("Episode deleted successfully");
            fetchMovieDetails();
        } catch (error) {
            toast.error("Failed to delete episode");
        } finally {
            setIsDeleting(false);
        }
    };

    const onClose = () => {
        setIsDialogOpen(false);
        setEpisodeEditor(null);
        setIndexEpisodeEditor(null);
        const currentParams = new URLSearchParams(searchParams.toString());
        currentParams.delete("episode");
        const newUrl =
            window.location.pathname +
            (currentParams.toString() ? `?${currentParams.toString()}` : "");
        router.replace(newUrl);
    };

    const renderEditor = useCallback(
        ({ field }: { field: any }) => (
            <Editor
                value={field.value || ""}
                onChange={(value) => {
                    field.onChange(value);
                }}
            />
        ),
        []
    );

    console.log("watch", watch());

    return (
        <>
            <form
                className='w-full space-y-4 md:space-y-6'
                onSubmit={handleSubmit(onSubmit)}
            >
                <div className='space-y-2'>
                    <Heading
                        title='Update Movie'
                        description='Modify and update existing movie information'
                    />
                    <Separator />
                </div>

                <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
                    {/* Content Information */}
                    <div className='space-y-6'>
                        <div className='space-y-4 rounded-lg border p-6'>
                            <h2 className='mb-2 text-lg font-semibold'>
                                Content Information
                            </h2>
                            <Tabs
                                value={lang}
                                onValueChange={(v) => setLang(v as Lang)}
                            >
                                <TabsList className='mb-4'>
                                    <TabsTrigger value='en'>
                                        English
                                    </TabsTrigger>
                                    <TabsTrigger value='my'>
                                        Myanmar
                                    </TabsTrigger>
                                </TabsList>
                                <TabsContent value='en'>
                                    <div className='space-y-6'>
                                        <div className='space-y-2'>
                                            <Label>
                                                Movie Name (English)
                                                <span className='text-lg leading-0 text-red-500'>
                                                    *
                                                </span>
                                            </Label>
                                            <Controller
                                                control={control}
                                                name='name.en'
                                                render={({ field }) => (
                                                    <Textarea
                                                        {...field}
                                                        placeholder='Enter movie name in English'
                                                    />
                                                )}
                                            />
                                            {errors.name?.en && (
                                                <p className='text-sm text-red-500'>
                                                    {errors.name.en.message}
                                                </p>
                                            )}
                                        </div>
                                        <div className='space-y-2'>
                                            <Label>Description (English)</Label>
                                            <Controller
                                                control={control}
                                                name='description.en'
                                                render={renderEditor}
                                            />
                                            {errors.description?.en && (
                                                <p className='text-sm text-red-500'>
                                                    {
                                                        errors.description.en
                                                            .message
                                                    }
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </TabsContent>
                                <TabsContent value='my'>
                                    <div className='space-y-6'>
                                        <div className='space-y-2'>
                                            <Label>
                                                Movie Name (Myanmar)
                                                <span className='text-lg leading-0 text-red-500'>
                                                    *
                                                </span>
                                            </Label>
                                            <Controller
                                                control={control}
                                                name='name.my'
                                                render={({ field }) => (
                                                    <Textarea
                                                        {...field}
                                                        placeholder='Enter movie name in Myanmar'
                                                    />
                                                )}
                                            />
                                            {errors.name?.my && (
                                                <p className='text-sm text-red-500'>
                                                    {errors.name.my.message}
                                                </p>
                                            )}
                                        </div>
                                        <div className='space-y-2'>
                                            <Label>Description (Myanmar)</Label>
                                            <Controller
                                                control={control}
                                                name='description.my'
                                                render={renderEditor}
                                            />
                                            {errors.description?.my && (
                                                <p className='text-sm text-red-500'>
                                                    {
                                                        errors.description.my
                                                            .message
                                                    }
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </TabsContent>
                            </Tabs>
                        </div>

                        {/* Media Files */}
                        <div className='space-y-4 rounded-lg border p-6'>
                            <h2 className='mb-2 text-lg font-semibold'>
                                Media Files
                            </h2>
                            <div className='flex flex-col items-center gap-3 sm:flex-row sm:items-start sm:justify-start'>
                                <div className='space-y-2'>
                                    <Label>
                                        <span className='font-semibold'>
                                            Thumbnail
                                        </span>
                                        <span className='text-lg leading-0 text-red-500'>
                                            *
                                        </span>
                                    </Label>
                                    <div className='mt-2 space-y-4'>
                                        <div className='flex flex-col items-center'>
                                            <ImageUpload
                                                trigger={trigger}
                                                fieldName='thumbnailUrl'
                                                value={watch("thumbnailUrl")}
                                                setValue={setValue}
                                                className='h-[250px] w-[180px]'
                                                description='Thumbnail image (2:3 ratio)'
                                            />
                                        </div>
                                    </div>
                                    {errors.thumbnailUrl && (
                                        <span className='text-sm text-red-500'>
                                            {errors.thumbnailUrl?.message}
                                        </span>
                                    )}
                                </div>
                                <div className='w-full space-y-2'>
                                    <Label>
                                        <span className='font-semibold'>
                                            Backdrop
                                        </span>
                                        <span className='text-lg leading-0 text-red-500'>
                                            *
                                        </span>
                                    </Label>
                                    <div className='mt-2 space-y-4'>
                                        <div className='flex flex-col items-center'>
                                            <ImageUpload
                                                trigger={trigger}
                                                fieldName='backdrop'
                                                value={watch("backdrop")}
                                                // onChange={(file) =>
                                                //     setBackdropImage(file)
                                                // }
                                                setValue={setValue}
                                                className='h-[150px] w-full sm:h-[200px]'
                                                description='Backdrop image (16:9 ratio)'
                                            />
                                        </div>
                                        {/* <div className='text-muted-foreground text-center text-sm'>
                                            Recommended size: 1920x1080 pixels (16:9
                                            ratio)
                                        </div> */}
                                    </div>
                                    {errors.backdrop && (
                                        <span className='text-sm text-red-500'>
                                            {errors.backdrop?.message}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className='space-y-4 rounded-lg border p-6'>
                        <h2 className='mb-2 text-lg font-semibold'>
                            Movie Details
                        </h2>

                        <div className='space-y-4'>
                            {tmdnMovie && (
                                <div className='flex flex-col justify-center space-y-2'>
                                    <Label>Tmdb</Label>

                                    <Input
                                        value={String(tmdnMovie)}
                                        placeholder='Enter TmdbMovie'
                                        disabled
                                    />
                                </div>
                            )}

                            {/* Slug */}
                            <div className='flex flex-col justify-center space-y-2'>
                                <Label>Slug</Label>
                                <Controller
                                    control={control}
                                    name='slug'
                                    render={({ field }) => (
                                        <Input
                                            {...field}
                                            placeholder='Enter slug'
                                        />
                                    )}
                                />
                            </div>

                            {/* Category */}
                            <div className='space-y-2'>
                                <Label>Category</Label>
                                <Controller
                                    control={control}
                                    name='categories'
                                    render={({ field }) => (
                                        <TreeSelect
                                            multiple
                                            data={categories}
                                            value={field.value}
                                            onValueChange={field.onChange}
                                            placeholder='Select category'
                                        />
                                    )}
                                />
                            </div>

                            {/* Production Countries */}
                            <div className='space-y-2'>
                                <Label>Production Countries</Label>
                                <Controller
                                    control={control}
                                    name='production_countries'
                                    render={({ field }) => (
                                        <Select
                                            value={field.value}
                                            onValueChange={field.onChange}
                                        >
                                            <SelectTrigger className='w-full'>
                                                <SelectValue placeholder='Select item type' />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {countries.map((item) => (
                                                    <SelectItem
                                                        key={item.id}
                                                        value={item.code}
                                                    >
                                                        {item.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                            </div>

                            {/* Genre */}
                            <div className='space-y-2'>
                                <Label>Genre</Label>
                                <Controller
                                    control={control}
                                    name='genres'
                                    render={({ field }) => (
                                        <Input
                                            {...field}
                                            placeholder='Enter genre'
                                        />
                                    )}
                                />
                            </div>

                            {/* Cast */}
                            <div className='space-y-2'>
                                <Label>Cast</Label>
                                <Controller
                                    control={control}
                                    name='cast'
                                    render={({ field }) => (
                                        <Textarea
                                            {...field}
                                            placeholder='Enter cast...'
                                        />
                                    )}
                                />
                                {errors.cast && (
                                    <p className='text-sm text-red-500'>
                                        {errors.cast.message as string}
                                    </p>
                                )}
                            </div>

                            {/* Director */}
                            <div className='space-y-2'>
                                <Label>Director</Label>
                                <Controller
                                    control={control}
                                    name='director'
                                    render={({ field }) => (
                                        <Textarea
                                            {...field}
                                            placeholder='Enter Director...'
                                        />
                                    )}
                                />
                            </div>

                            {/* View Count */}
                            <div className='space-y-2'>
                                <Label>View Count</Label>

                                <Controller
                                    control={control}
                                    name='viewCount'
                                    render={({ field }) => (
                                        <Input
                                            {...field}
                                            placeholder='Enter view count'
                                        />
                                    )}
                                />
                            </div>

                            {/* Release Date */}
                            <div className='space-y-2'>
                                <Label>Release Date</Label>
                                <div className='relative'>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant='outline'
                                                className='w-full justify-start text-left font-normal'
                                            >
                                                <CalendarIcon className='mr-2 h-4 w-4' />
                                                {watch("releaseDate") ? (
                                                    format(
                                                        new Date(
                                                            watch(
                                                                "releaseDate"
                                                            ) || ""
                                                        ),
                                                        "PPP"
                                                    )
                                                ) : (
                                                    <span>
                                                        Select release date
                                                    </span>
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
                                                    watch("releaseDate")
                                                        ? new Date(
                                                              watch(
                                                                  "releaseDate"
                                                              ) || ""
                                                          )
                                                        : undefined
                                                }
                                                onSelect={(date) => {
                                                    if (date) {
                                                        const currentTime =
                                                            watch("releaseDate")
                                                                ? new Date(
                                                                      watch(
                                                                          "releaseDate"
                                                                      ) || ""
                                                                  )
                                                                : new Date();
                                                        date.setHours(
                                                            currentTime.getHours(),
                                                            currentTime.getMinutes(),
                                                            currentTime.getSeconds()
                                                        );
                                                        const localDateTime =
                                                            date
                                                                .toISOString()
                                                                .slice(0, 19);
                                                        setValue(
                                                            "releaseDate",
                                                            localDateTime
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
                                                        watch("releaseDate")
                                                            ? format(
                                                                  new Date(
                                                                      watch(
                                                                          "releaseDate"
                                                                      ) || ""
                                                                  ),
                                                                  "HH:mm:ss"
                                                              )
                                                            : ""
                                                    }
                                                    onChange={(e) => {
                                                        if (
                                                            watch("releaseDate")
                                                        ) {
                                                            const [
                                                                hours,
                                                                minutes,
                                                                seconds
                                                            ] = e.target.value
                                                                .split(":")
                                                                .map(Number);
                                                            const date =
                                                                new Date(
                                                                    watch(
                                                                        "releaseDate"
                                                                    ) || ""
                                                                );
                                                            date.setHours(
                                                                hours || 0,
                                                                minutes || 0,
                                                                seconds || 0
                                                            );
                                                            // Format to LocalDateTime (YYYY-MM-DDTHH:mm:ss)
                                                            const localDateTime =
                                                                date
                                                                    .toISOString()
                                                                    .slice(
                                                                        0,
                                                                        19
                                                                    );
                                                            setValue(
                                                                "releaseDate",
                                                                localDateTime
                                                            );
                                                        }
                                                    }}
                                                />
                                            </div>
                                        </PopoverContent>
                                    </Popover>
                                </div>
                                {errors.releaseDate && (
                                    <p className='text-sm text-red-600'>
                                        {errors.releaseDate.message}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Action */}
                        <div className='grid grid-cols-3 gap-4'>
                            <div className='flex items-center space-x-2'>
                                <Switch
                                    checked={watch("isSeries")}
                                    onCheckedChange={(checked) =>
                                        setValue("isSeries", checked)
                                    }
                                />
                                <span>Series</span>
                            </div>

                            <div className='flex items-center space-x-2'>
                                <Switch
                                    checked={watch("isPremium")}
                                    onCheckedChange={(checked) =>
                                        setValue("isPremium", checked)
                                    }
                                />{" "}
                                <span>Premium</span>
                            </div>

                            <div className='flex items-center space-x-2'>
                                <Switch
                                    checked={watch("status") === "published"}
                                    onCheckedChange={(checked) => {
                                        setValue(
                                            "status",
                                            checked
                                                ? "published"
                                                : "unPublished"
                                        );
                                        if (checked) {
                                            if (!watch("publishedAt")) {
                                                const today = new Date();
                                                const year =
                                                    today.getFullYear();
                                                const month = String(
                                                    today.getMonth() + 1
                                                ).padStart(2, "0");
                                                const day = String(
                                                    today.getDate()
                                                ).padStart(2, "0");
                                                setValue(
                                                    "publishedAt",
                                                    `${year}-${month}-${day}`
                                                );
                                            }
                                        } else {
                                            setValue("publishedAt", undefined);
                                        }
                                    }}
                                />{" "}
                                <span>Publish</span>
                            </div>
                            {watch("status") === "published" && (
                                <div className='mt-2 w-full space-y-2'>
                                    <Label>Publish Date</Label>
                                    <Controller
                                        key={watch("status")}
                                        control={control}
                                        name='publishedAt'
                                        render={({ field }) => (
                                            <Popover>
                                                <PopoverTrigger asChild>
                                                    <Button
                                                        variant='outline'
                                                        className='w-full justify-start text-left font-normal'
                                                    >
                                                        <CalendarIcon className='mr-2 h-4 w-4' />
                                                        {field.value ? (
                                                            format(
                                                                new Date(
                                                                    field.value
                                                                ),
                                                                "PPP"
                                                            )
                                                        ) : (
                                                            <span>
                                                                Select publish
                                                                date
                                                            </span>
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
                                                            field.value
                                                                ? new Date(
                                                                      field.value
                                                                  )
                                                                : undefined
                                                        }
                                                        onSelect={(date) => {
                                                            if (date) {
                                                                const year =
                                                                    date.getFullYear();
                                                                const month =
                                                                    String(
                                                                        date.getMonth() +
                                                                            1
                                                                    ).padStart(
                                                                        2,
                                                                        "0"
                                                                    );
                                                                const day =
                                                                    String(
                                                                        date.getDate()
                                                                    ).padStart(
                                                                        2,
                                                                        "0"
                                                                    );
                                                                field.onChange(
                                                                    `${year}-${month}-${day}`
                                                                );
                                                            }
                                                        }}
                                                        initialFocus
                                                    />
                                                </PopoverContent>
                                            </Popover>
                                        )}
                                    />
                                    {errors.publishedAt && (
                                        <p className='text-sm text-red-600'>
                                            {errors.publishedAt.message}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Episode*/}
                <div className='space-y-4 rounded-lg border p-6'>
                    <div className='flex items-center justify-between'>
                        <h3 className='text-lg font-semibold'>
                            Episodes ({episodes?.length})
                        </h3>
                        <Button
                            type='button'
                            onClick={() => {
                                setIsDialogOpen(true);
                            }}
                            size='sm'
                        >
                            <BadgePlus className='mr-1 h-4 w-4' />
                            Add Episode
                        </Button>
                    </div>

                    {episodes.length === 0 ? (
                        <div className='flex flex-col items-center justify-center rounded-md border border-dashed p-8'>
                            <div className='text-muted-foreground mb-2'>
                                <svg
                                    xmlns='http://www.w3.org/2000/svg'
                                    width='24'
                                    height='24'
                                    viewBox='0 0 24 24'
                                    fill='none'
                                    stroke='currentColor'
                                    strokeWidth='2'
                                    strokeLinecap='round'
                                    strokeLinejoin='round'
                                    className='mb-2 h-12 w-12'
                                >
                                    <path d='m10 7 5 3-5 3Z' />
                                    <rect
                                        width='20'
                                        height='14'
                                        x='2'
                                        y='3'
                                        rx='2'
                                    />
                                    <path d='M12 17v4' />
                                    <path d='M8 21h8' />
                                </svg>
                            </div>
                            <p className='text-muted-foreground text-center'>
                                No episodes added yet
                            </p>
                            <p className='text-muted-foreground text-center text-sm'>
                                Click the Add Episode button to add a new
                                episode
                            </p>
                        </div>
                    ) : (
                        <div className='max-h-[400px] space-y-2 overflow-auto'>
                            {episodes.map((episode, index) => (
                                <div
                                    key={index}
                                    className='flex items-center justify-between gap-4 rounded-md border px-4 py-1'
                                >
                                    <div className='flex-1 space-y-2'>
                                        <h4 className='line-clamp-1 font-medium'>
                                            {episode.translations.find(
                                                (item) =>
                                                    item.languageCode === "en"
                                            )?.title ||
                                                `Episode ${episode.seriesPart}`}
                                        </h4>
                                        {/* <p className='text-muted-foreground truncate text-sm'>
                                            {episode.videoUrl ? (
                                                <a
                                                    href={episode.videoUrl}
                                                    target='_blank'
                                                    rel='noopener noreferrer'
                                                    className='inline-block max-w-[200px] overflow-hidden text-sm text-ellipsis whitespace-nowrap text-blue-600 hover:text-blue-800 hover:underline xl:max-w-[400px]'
                                                    title={episode.videoUrl}
                                                >
                                                    {episode.videoUrl}
                                                </a>
                                            ) : (
                                                <p className='text-muted-foreground text-sm'>
                                                    No video URL
                                                </p>
                                            )}
                                        </p> */}
                                        <div className='text-muted-foreground flex flex-col gap-2'>
                                            <div className='flex items-center gap-2 text-sm'>
                                                <Badge className='border-blue-200 bg-blue-50 text-blue-700'>
                                                    Part {episode.seriesPart}
                                                </Badge>
                                                <Badge
                                                    variant={
                                                        episode.isPremium
                                                            ? "premium"
                                                            : "default"
                                                    }
                                                >
                                                    {episode.isPremium
                                                        ? "Premium"
                                                        : "Free"}
                                                </Badge>
                                                <Badge
                                                    variant={
                                                        episode.status ===
                                                        "published"
                                                            ? "success"
                                                            : "destructive"
                                                    }
                                                >
                                                    {episode.status ===
                                                    "published"
                                                        ? "Published"
                                                        : "Unpublished"}
                                                </Badge>
                                            </div>
                                        </div>
                                    </div>

                                    <div className='flex flex-col space-y-2'>
                                        <Button
                                            type='button'
                                            variant='ghost'
                                            size='sm'
                                            onClick={() => {
                                                setIsDialogOpen(true);
                                                setEpisodeEditor(episode);
                                                setIndexEpisodeEditor(
                                                    index + 1
                                                );
                                            }}
                                        >
                                            <Pencil className='h-4 w-4' />
                                        </Button>
                                        <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <Button
                                                    variant='ghost'
                                                    size='sm'
                                                    disabled={isDeleting}
                                                >
                                                    <X className='h-4 w-4' />
                                                </Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle>
                                                        Are you sure you want to
                                                        delete this episode?
                                                    </AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                        This action cannot be
                                                        undone. This will
                                                        permanently delete the
                                                        episode and remove it
                                                        from our servers.
                                                    </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                    <AlertDialogCancel>
                                                        Cancel
                                                    </AlertDialogCancel>
                                                    <AlertDialogAction
                                                        onClick={() =>
                                                            handleRemoveEpisode(
                                                                episode.id
                                                            )
                                                        }
                                                        className='bg-destructive text-destructive-foreground hover:bg-destructive/90'
                                                    >
                                                        Delete
                                                    </AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className='flex justify-end gap-2'>
                    <Button
                        type='button'
                        variant='outline'
                        disabled={isSubmitting}
                        className='w-fit px-8 py-5'
                        onClick={() => router.push("/movie-management")}
                    >
                        <X className='mr-1 h-4 w-4' />
                        Cancel
                    </Button>
                    <Button
                        className='w-fit px-8 py-5'
                        type='submit'
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
                            <Loader2 className='mr-1 h-4 w-4 animate-spin' />
                        ) : (
                            <Save className='mr-1 h-4 w-4' />
                        )}
                        Save
                    </Button>
                </div>
            </form>
            <EpisodeSingleDialog
                videoId={movieId as string}
                episodeId={episodeEditor?.id as unknown as string}
                data={episodeEditor}
                onClose={onClose}
                length={episodes.length}
                isOpen={isDialogOpen || isEpisode}
                episodesArray={episodes}
                indexEpisodeEditor={indexEpisodeEditor}
                fetchEpisodes={fetchMovieDetails}
            />
        </>
    );
}
