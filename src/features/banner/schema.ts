import { z } from "zod";

export const bannerSchema = z
    .object({
        imageUrl: z
            .string()
            .min(1, "Image url is required")
            .url("Image url must be a valid URL"),
        redirectUrl: z.string().optional(),
        videoId: z.number().optional(),
        position: z.string().optional(),
        order: z.number().int().min(0, "Order must be a non-negative integer"),
        webPageId: z.string().min(1, "Page is required"),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
        isActive: z.boolean(),
        optionType: z.enum(["redirect", "video"])
    })
    .refine(
        (data) => {
            if (data.optionType === "redirect") {
                return !!data.redirectUrl && data.redirectUrl.trim().length > 0;
            }
            if (data.optionType === "video") {
                return data.videoId !== undefined && data.videoId !== null;
            }
            return false;
        },
        {
            message: "You must enter a Redirect URL or select a Video",
            path: ["redirectUrl", "videoId"]
        }
    );

export type BannerForm = z.infer<typeof bannerSchema>;
