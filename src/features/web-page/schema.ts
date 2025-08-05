import { z } from "zod";

export const formSchema = z.object({
    slug: z.string().min(1, "Slug is required"),
    code: z.string().optional(),
    isActive: z.number().default(0),
    displayOnMenu: z.boolean().default(false),
    category: z.string().optional(),
    // category: z.array(z.string()).optional(),
    name: z.object({
        en: z.string().min(1, "Name in English is required"),
        my: z.string().min(1, "Name in Myanmar is required")
    })
});

export type PageFormValues = z.infer<typeof formSchema>;

export const TYPE_PAGES = [
    { value: 1, label: "Fiml page" },
    { value: 2, label: "Other" }
];
