import { z } from "zod";

export const translationSchema = z.object({
    name: z.string().min(1, "Name is required"),
    languageCode: z.string().min(1, "Language code is required")
});

export const ruleTranslationSchema = z.object({
    description: z.string().min(1, "Description is required"),
    languageCode: z.string().min(1, "Language code is required")
});

export const formSchemaLuckySpin = z.object({
    name: z
        .array(translationSchema)
        .min(1, "At least one translation is required"),
    startTime: z.string().min(1, "Start time is required"),
    endTime: z.string().min(1, "End time is required"),
    rules: z
        .array(ruleTranslationSchema)
        .min(1, "At least one rule translation is required")
});

export type FormValuesLuckySpin = z.infer<typeof formSchemaLuckySpin>;
