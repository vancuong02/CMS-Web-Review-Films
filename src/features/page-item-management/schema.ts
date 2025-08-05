import { z } from "zod";

export const webPageItemSchema = z
    .object({
        name: z.object({
            en: z.string().min(1, "English name is required"),
            my: z.string().min(1, "Myanmar name is required")
        }),
        itemType: z.string().min(1, "Please select an item type"),
        slug: z.string().optional(),
        styleId: z.string().min(1, "Please select a style"),

        isActive: z.enum(["0", "1"]),
        limitNumber: z
            .number()
            .min(0, "Limit number must be at least 0")
            .max(100, "Limit number cannot exceed 100"),
        category: z.string().optional(),
        webPageId: z.number()
    })
    .superRefine((data, ctx) => {
        if (data.itemType === "category" && !data.category) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Category is required",
                path: ["category"]
            });
        }
    });

export type WebPageItemForm = z.infer<typeof webPageItemSchema>;
