import { z } from "zod";

export const movieSchema = z.object({
    name: z.object({
        en: z.string().min(1, "Movie name (English) is required"),
        my: z.string().min(1, "Movie name (Myanmar) is required")
    }),
    description: z.object({
        en: z.string().optional(),
        my: z.string().optional()
    }),
    status: z.string().default("unPublished"),
    thumbnailUrl: z.string().min(1, "Thumbnail is required"),
    backdrop: z.string().min(1, "Backdrop is required"),
    slug: z.string().optional(),
    isSeries: z.boolean().default(false),
    isPremium: z.boolean().default(false),
    categories: z.array(z.string()).optional(),
    genres: z.string().optional(),
    cast: z.string().optional(),
    director: z.string().optional(),
    production_countries: z.string().optional(),
    releaseDate: z.string().optional(),
    publishedAt: z.string().optional(),
    viewCount: z.coerce.number().default(0)
    // episodes: z
    //     .array(
    //         z.object({
    //             videoUrl: z.string().url("Video URL must be a valid URL"),
    //             seriesPart: z.number().min(1, "Series part is required"),
    //             isPremium: z.boolean().default(false),
    //             status: z.string().default("published"),
    //             duration: z.number().default(0),
    //             viewCount: z.number().default(0),
    //             translations: z
    //                 .array(
    //                     z.object({
    //                         languageCode: z.string(),
    //                         title: z.string().min(1, "Title is required"),
    //                         description: z.string().optional()
    //                     })
    //                 )
    //                 .min(1, "At least one translation is required")
    //         })
    //     )
    //     .default([])
});
export type MovieForm = z.infer<typeof movieSchema>;

export const episodeSchema = z.object({
    videoUrl: z.string().url("Video URL must be a valid URL"),
    seriesPart: z.number().min(1, "Series part is required"),
    isPremium: z.boolean().default(false),
    status: z.string().default("published"),
    duration: z.number().default(0),
    viewCount: z.coerce.number().default(0),
    translations: z
        .array(
            z.object({
                languageCode: z.string(),
                title: z.string().min(1, "Title is required"),
                description: z.string().optional()
            })
        )
        .min(1, "At least one translation is required")
});

export type EpisodeForm = z.infer<typeof episodeSchema>;

export type ICategory = {
    value: string;
    label: string;
};
