import { AlertDialogHeader } from "@/components/ui/alert-dialog";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle
} from "@/components/ui/dialog";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { TMovieEpisode, TMovieEpisodeBody } from "@/services/movie.service";
import movieService from "@/services/movie.service";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Save, X } from "lucide-react";
import { useEffect } from "react";
import { EpisodeForm, episodeSchema } from "../schema";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";

type TEpisodeProps = {
    length: number;
    isOpen: boolean;
    onClose: () => void;
    indexEpisodeEditor: number | null;
    data?: Omit<TMovieEpisode, "id"> | null;
    episodesArray: Omit<TMovieEpisode, "id">[];
    videoId: string;
    episodeId: string;
    fetchEpisodes: () => Promise<void>;
};

export default function EpisodeSingleDialog({
    data,
    length,
    isOpen,
    onClose,
    episodesArray,
    indexEpisodeEditor,
    videoId,
    episodeId,
    fetchEpisodes
}: TEpisodeProps) {
    const episodeForm = useForm<EpisodeForm>({
        resolver: zodResolver(episodeSchema),
        defaultValues: {
            videoUrl: data ? data.videoUrl : "",
            seriesPart: data ? length : length + 1,
            isPremium: data ? data.isPremium : false,
            status: data ? data.status : "unPublished",
            duration: data?.duration ?? 0,
            viewCount: data?.viewCount ?? 0,
            translations: data
                ? data.translations.map((trans) => ({
                      languageCode: trans.languageCode,
                      title: trans.title,
                      description: trans.description
                  }))
                : [
                      {
                          languageCode: "en",
                          title: "",
                          description: ""
                      },
                      {
                          languageCode: "my",
                          title: "",
                          description: ""
                      }
                  ]
        }
    });

    const onCloseModal = () => {
        onClose();
        episodeForm.reset();
    };

    const handleAddEpisode = async (formData: EpisodeForm) => {
        try {
            if (indexEpisodeEditor) {
                const episodeData: TMovieEpisodeBody = {
                    id: indexEpisodeEditor,
                    ...formData,
                    videoId: videoId
                };

                await movieService.updateEpisode(
                    Number(episodeId),
                    episodeData
                );
                episodesArray[indexEpisodeEditor - 1] = episodeData;
                toast.success("Episode updated successfully");
                await fetchEpisodes();
            } else {
                const episodeData: Omit<TMovieEpisodeBody, "id"> = {
                    ...formData,
                    videoId: videoId
                };
                await movieService.addEpisode(episodeData as TMovieEpisodeBody);
                toast.success("Episode added successfully");
                await fetchEpisodes();
            }
            onCloseModal();
        } catch (error) {
            toast.error("Failed to save episode");
        }
    };

    useEffect(() => {
        if (data) {
            episodeForm.setValue("videoUrl", data.videoUrl),
                episodeForm.setValue("seriesPart", data.seriesPart),
                episodeForm.setValue("isPremium", data.isPremium),
                episodeForm.setValue("status", data.status),
                episodeForm.setValue("duration", data.duration || 0),
                episodeForm.setValue("viewCount", data.viewCount || 0),
                episodeForm.setValue(
                    "translations",
                    data.translations.map((trans) => ({
                        languageCode: trans.languageCode,
                        title: trans.title,
                        description: trans.description
                    }))
                );
        }
    }, [data, episodeForm]);

    return (
        <Dialog open={isOpen} onOpenChange={onCloseModal}>
            <DialogContent className='max-h-[90%] overflow-auto sm:max-w-[600px]'>
                <AlertDialogHeader>
                    <DialogTitle>
                        {data ? "Update" : "Add New"} Episode
                    </DialogTitle>
                    <DialogDescription>
                        Fill in the details for the new episode. Click save when
                        you&apos;re done.
                    </DialogDescription>
                </AlertDialogHeader>

                <Form {...episodeForm}>
                    <form
                        onSubmit={(e) => {
                            episodeForm.handleSubmit(handleAddEpisode)(e);
                        }}
                        className='grid gap-4 py-4'
                    >
                        <FormField
                            control={episodeForm.control}
                            name='videoUrl'
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel htmlFor='videoUrl'>
                                        Video URL
                                        <span className='text-lg leading-0 text-red-500'>
                                            *
                                        </span>
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            id='videoUrl'
                                            placeholder='https://example.com/video.mp4'
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={episodeForm.control}
                            name='seriesPart'
                            render={({ field }) => (
                                <FormItem className='gap-0'>
                                    <FormLabel htmlFor='seriesPart'>
                                        Series Part
                                        <span className='text-lg text-red-500'>
                                            *
                                        </span>
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            id='seriesPart'
                                            type='number'
                                            placeholder='1'
                                            {...field}
                                            onChange={(e) =>
                                                field.onChange(
                                                    parseInt(e.target.value) ||
                                                        1
                                                )
                                            }
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={episodeForm.control}
                            name='duration'
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel htmlFor='duration'>
                                        Duration (minutes)
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            id='duration'
                                            type='number'
                                            placeholder='Enter duration'
                                            {...field}
                                            onChange={(e) =>
                                                field.onChange(
                                                    parseInt(e.target.value) ||
                                                        0
                                                )
                                            }
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={episodeForm.control}
                            name='viewCount'
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel htmlFor='viewCount'>
                                        View Count
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            id='viewCount'
                                            type='number'
                                            placeholder='Enter number of views'
                                            {...field}
                                            onChange={(e) =>
                                                field.onChange(
                                                    parseInt(e.target.value) ||
                                                        0
                                                )
                                            }
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className='grid grid-cols-2 gap-4'>
                            <FormField
                                control={episodeForm.control}
                                name='isPremium'
                                render={({ field }) => (
                                    <FormItem className='flex items-center space-x-2'>
                                        <FormControl>
                                            <Switch
                                                checked={field.value}
                                                onCheckedChange={field.onChange}
                                            />
                                        </FormControl>
                                        <FormLabel htmlFor='isPremium'>
                                            Premium
                                        </FormLabel>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={episodeForm.control}
                                name='status'
                                render={({ field }) => (
                                    <FormItem className='flex items-center space-x-2'>
                                        <FormControl>
                                            <Switch
                                                checked={
                                                    field.value === "published"
                                                }
                                                onCheckedChange={(checked) =>
                                                    field.onChange(
                                                        checked
                                                            ? "published"
                                                            : "unPublished"
                                                    )
                                                }
                                            />
                                        </FormControl>
                                        <FormLabel>Publish</FormLabel>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                        <div className='mt-4 space-y-2'>
                            <FormLabel>Translations</FormLabel>
                            <Tabs defaultValue='en' className='w-full'>
                                <TabsList className='grid w-full grid-cols-2'>
                                    <TabsTrigger value='en'>
                                        English
                                    </TabsTrigger>
                                    <TabsTrigger value='my'>
                                        Myanmar
                                    </TabsTrigger>
                                </TabsList>
                                <TabsContent
                                    value='en'
                                    className='mt-2 space-y-4'
                                >
                                    <FormField
                                        control={episodeForm.control}
                                        name={`translations.${episodeForm.getValues("translations")?.findIndex((t) => t.languageCode === "en") ?? 0}.title`}
                                        render={({ field }) => (
                                            <FormItem className='gap-0'>
                                                <FormLabel htmlFor='title-en'>
                                                    Title (English)
                                                    <span className='text-lg text-red-500'>
                                                        *
                                                    </span>
                                                </FormLabel>
                                                <FormControl>
                                                    <Input
                                                        id='title-en'
                                                        placeholder='Episode title in English'
                                                        {...field}
                                                        onChange={(e) => {
                                                            field.onChange(
                                                                e.target.value
                                                            );
                                                            const translations =
                                                                episodeForm.getValues(
                                                                    "translations"
                                                                ) || [];
                                                            const index =
                                                                translations.findIndex(
                                                                    (t) =>
                                                                        t.languageCode ===
                                                                        "en"
                                                                );
                                                            if (index >= 0) {
                                                                translations[
                                                                    index
                                                                ].title =
                                                                    e.target.value;
                                                            } else {
                                                                translations.push(
                                                                    {
                                                                        languageCode:
                                                                            "en",
                                                                        title: e
                                                                            .target
                                                                            .value,
                                                                        description:
                                                                            ""
                                                                    }
                                                                );
                                                            }
                                                            episodeForm.setValue(
                                                                "translations",
                                                                translations
                                                            );
                                                        }}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={episodeForm.control}
                                        name={`translations.${episodeForm.getValues("translations")?.findIndex((t) => t.languageCode === "en") ?? 0}.description`}
                                        render={({ field }) => (
                                            <FormItem className='gap-2'>
                                                <FormLabel htmlFor='description-en'>
                                                    Description (English)
                                                </FormLabel>
                                                <FormControl>
                                                    <Textarea
                                                        id='description-en'
                                                        placeholder='Episode description in English'
                                                        {...field}
                                                        onChange={(e) => {
                                                            field.onChange(
                                                                e.target.value
                                                            );
                                                            const translations =
                                                                episodeForm.getValues(
                                                                    "translations"
                                                                ) || [];
                                                            const index =
                                                                translations.findIndex(
                                                                    (t) =>
                                                                        t.languageCode ===
                                                                        "en"
                                                                );
                                                            if (index >= 0) {
                                                                translations[
                                                                    index
                                                                ].description =
                                                                    e.target.value;
                                                            } else {
                                                                translations.push(
                                                                    {
                                                                        languageCode:
                                                                            "en",
                                                                        title: "",
                                                                        description:
                                                                            e
                                                                                .target
                                                                                .value
                                                                    }
                                                                );
                                                            }
                                                            episodeForm.setValue(
                                                                "translations",
                                                                translations
                                                            );
                                                        }}
                                                    />
                                                </FormControl>
                                            </FormItem>
                                        )}
                                    />
                                </TabsContent>
                                <TabsContent
                                    value='my'
                                    className='mt-2 space-y-4'
                                >
                                    <FormField
                                        control={episodeForm.control}
                                        name={`translations.${episodeForm.getValues("translations")?.findIndex((t) => t.languageCode === "my") ?? 0}.title`}
                                        render={({ field }) => (
                                            <FormItem className='gap-0'>
                                                <FormLabel htmlFor='title-my'>
                                                    Title (Myanmar)
                                                    <span className='text-lg text-red-500'>
                                                        *
                                                    </span>
                                                </FormLabel>
                                                <FormControl>
                                                    <Input
                                                        id='title-my'
                                                        placeholder='Episode title in Myanmar'
                                                        {...field}
                                                        onChange={(e) => {
                                                            field.onChange(
                                                                e.target.value
                                                            );
                                                            const translations =
                                                                episodeForm.getValues(
                                                                    "translations"
                                                                ) || [];
                                                            const index =
                                                                translations.findIndex(
                                                                    (t) =>
                                                                        t.languageCode ===
                                                                        "my"
                                                                );
                                                            if (index >= 0) {
                                                                translations[
                                                                    index
                                                                ].title =
                                                                    e.target.value;
                                                            } else {
                                                                translations.push(
                                                                    {
                                                                        languageCode:
                                                                            "my",
                                                                        title: e
                                                                            .target
                                                                            .value,
                                                                        description:
                                                                            ""
                                                                    }
                                                                );
                                                            }
                                                            episodeForm.setValue(
                                                                "translations",
                                                                translations
                                                            );
                                                        }}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={episodeForm.control}
                                        name={`translations.${episodeForm.getValues("translations")?.findIndex((t) => t.languageCode === "my") ?? 0}.description`}
                                        render={({ field }) => (
                                            <FormItem className='gap-2'>
                                                <FormLabel htmlFor='description-my'>
                                                    Description (Myanmar)
                                                </FormLabel>
                                                <FormControl>
                                                    <Textarea
                                                        id='description-my'
                                                        placeholder='Episode description in Myanmar'
                                                        {...field}
                                                        onChange={(e) => {
                                                            field.onChange(
                                                                e.target.value
                                                            );
                                                            const translations =
                                                                episodeForm.getValues(
                                                                    "translations"
                                                                ) || [];
                                                            const index =
                                                                translations.findIndex(
                                                                    (t) =>
                                                                        t.languageCode ===
                                                                        "my"
                                                                );
                                                            if (index >= 0) {
                                                                translations[
                                                                    index
                                                                ].description =
                                                                    e.target.value;
                                                            } else {
                                                                translations.push(
                                                                    {
                                                                        languageCode:
                                                                            "my",
                                                                        title: "",
                                                                        description:
                                                                            e
                                                                                .target
                                                                                .value
                                                                    }
                                                                );
                                                            }
                                                            episodeForm.setValue(
                                                                "translations",
                                                                translations
                                                            );
                                                        }}
                                                    />
                                                </FormControl>
                                            </FormItem>
                                        )}
                                    />
                                </TabsContent>
                            </Tabs>
                        </div>

                        <DialogFooter>
                            <Button
                                type='button'
                                variant='outline'
                                onClick={onCloseModal}
                            >
                                <X className='mr-1 h-4 w-4' />
                                Cancel
                            </Button>
                            <Button type='submit'>
                                <Save className='mr-1 h-4 w-4' />
                                Save Episode
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
