"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useForm, Controller, FormProvider } from "react-hook-form";
import { Heading } from "@/components/ui/heading";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import luckyDrawService from "@/services/lucky-draw.service";
import { ILuckyDrawReq } from "@/types/lucky-draw.type";
import { format } from "date-fns";
import { Editor } from "@/components/ui/editor";

export default function PageDetailLuckyDraw() {
    const [lang, setLang] = useState<"en" | "my">("en");
    const params = useParams();
    const drawId = Number(params.id);
    const methods = useForm<ILuckyDrawReq>();
    const { control, reset } = methods;

    const renderEditor = useCallback(
        ({ field }: { field: any }) => (
            <Editor
                value={field.value || ""}
                onChange={(value) => field.onChange(value)}
                placeholder={
                    lang === "en"
                        ? "Enter rules in English"
                        : "Enter rules in Myanmar"
                }
                size='sm'
                className='min-h-[300px] resize-none'
                disabled={true}
            />
        ),
        [lang]
    );

    useEffect(() => {
        const fetchLuckyDraw = async () => {
            if (!drawId) return;
            try {
                const res =
                    await luckyDrawService.getLuckyDrawsByPoolId(drawId);
                const nameEn =
                    res.names?.find((t) => t.languageCode === "en")?.name || "";
                const nameMy =
                    res.names?.find((t) => t.languageCode === "my")?.name || "";
                const ruleEn =
                    res.rule?.descriptions?.find(
                        (t: any) => t.languageCode === "en"
                    )?.description || "";
                const ruleMy =
                    res.rule?.descriptions?.find((t) => t.languageCode === "my")
                        ?.description || "";

                reset({
                    ...res,
                    names: [
                        { name: nameEn, languageCode: "en" },
                        { name: nameMy, languageCode: "my" }
                    ],
                    rules: [
                        { description: ruleEn, languageCode: "en" },
                        { description: ruleMy, languageCode: "my" }
                    ]
                });
            } catch (error) {}
        };
        fetchLuckyDraw();
    }, [drawId, reset]);

    return (
        <FormProvider {...methods}>
            <div className='space-y-4 p-4 md:px-6'>
                <Heading
                    title='Draw Details'
                    description='View draw information'
                />
                <div className='grid grid-cols-1 gap-6 md:grid-cols-1'>
                    <div className='space-y-4 rounded-lg border p-6'>
                        <div className='grid grid-cols-1 gap-4 md:grid-cols-4'>
                            <div className='space-y-2'>
                                <Label>Start Time</Label>
                                <Input
                                    value={
                                        control._formValues.startTime
                                            ? format(
                                                  new Date(
                                                      control._formValues.startTime
                                                  ),
                                                  "PPP"
                                              )
                                            : ""
                                    }
                                    disabled
                                />
                            </div>
                            <div className='space-y-2'>
                                <Label>End Time</Label>
                                <Input
                                    value={
                                        control._formValues.endTime
                                            ? format(
                                                  new Date(
                                                      control._formValues.endTime
                                                  ),
                                                  "PPP"
                                              )
                                            : ""
                                    }
                                    disabled
                                />
                            </div>
                            <div className='space-y-2'>
                                <Label>Limit Reward</Label>
                                <Input
                                    value={
                                        control._formValues.limitReward || ""
                                    }
                                    disabled
                                />
                            </div>
                            <div className='space-y-2'>
                                <Label>Status</Label>
                                <Input
                                    value={
                                        control._formValues.status === 1
                                            ? "Active"
                                            : "Inactive"
                                    }
                                    disabled
                                />
                            </div>
                        </div>
                    </div>
                    <div className='space-y-4 rounded-lg border p-6'>
                        <h2 className='mb-2 text-lg font-semibold'>
                            Lucky Draw Information
                        </h2>
                        <Tabs
                            value={lang}
                            onValueChange={(v) => setLang(v as "en" | "my")}
                        >
                            <TabsList className='mb-4'>
                                <TabsTrigger value='en'>English</TabsTrigger>
                                <TabsTrigger value='my'>Myanmar</TabsTrigger>
                            </TabsList>
                            <TabsContent value='en'>
                                <div className='grid grid-cols-1 gap-4 md:grid-cols-1'>
                                    <div className='space-y-2'>
                                        <Label>Name (English)</Label>
                                        <Textarea
                                            value={
                                                control._formValues.names?.find(
                                                    (t: any) =>
                                                        t.languageCode === "en"
                                                )?.name || ""
                                            }
                                            disabled
                                        />
                                    </div>
                                    <div className='space-y-2'>
                                        <Label>Rules (English)</Label>
                                        <Controller
                                            control={control}
                                            render={renderEditor}
                                            name='rules.0.description'
                                        />
                                    </div>
                                </div>
                            </TabsContent>
                            <TabsContent value='my'>
                                <div className='grid grid-cols-1 gap-4 md:grid-cols-1'>
                                    <div className='space-y-2'>
                                        <Label>Name (Myanmar)</Label>
                                        <Textarea
                                            value={
                                                control._formValues.names?.find(
                                                    (t: any) =>
                                                        t.languageCode === "my"
                                                )?.name || ""
                                            }
                                            disabled
                                        />
                                    </div>
                                    <div className='space-y-2'>
                                        <Label>Rules (Myanmar)</Label>
                                        <Controller
                                            control={control}
                                            render={renderEditor}
                                            name='rules.1.description'
                                        />
                                    </div>
                                </div>
                            </TabsContent>
                        </Tabs>
                    </div>
                </div>
            </div>
        </FormProvider>
    );
}
