"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import popupService from "@/services/popup.service";
import { IPopup } from "@/types/popup.type";
import { Heading } from "@/components/ui/heading";
import Image from "next/image";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";

export default function PageDetailPopup() {
    const [popup, setPopup] = useState<IPopup | null>(null);
    const [lang, setLang] = useState<"en" | "my">("en");

    const params = useParams();
    const id = Number(params.slug);

    const fetchPopup = useCallback(async () => {
        try {
            if (!id) return;
            const res = await popupService.getPopupById(id);
            setPopup(res);
        } catch (error) {}
    }, [id]);

    useEffect(() => {
        fetchPopup();
    }, [fetchPopup]);

    if (!popup) return null;

    const getTranslation = (languageCode: string) => {
        return popup.translations.find((t) => t.languageCode === languageCode);
    };

    const enTranslation = getTranslation("en");
    const myTranslation = getTranslation("my");

    return (
        <div className='space-y-4 p-4 md:px-6'>
            <Heading
                title='Popup Details'
                description='View popup information'
            />
            <div className='grid grid-cols-1 gap-4'>
                <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
                    {/* Content Information */}
                    <div className='space-y-4 rounded-lg border p-6'>
                        <h2 className='mb-2 text-lg font-semibold'>
                            Content Information
                        </h2>
                        <div className='space-y-4'>
                            <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                                <div className='space-y-2'>
                                    <Label>Start Date</Label>
                                    <Input
                                        value={format(
                                            new Date(popup.startDate),
                                            "PPP"
                                        )}
                                        disabled
                                    />
                                </div>
                                <div className='space-y-2'>
                                    <Label>End Date</Label>
                                    <Input
                                        value={format(
                                            new Date(popup.endDate),
                                            "PPP"
                                        )}
                                        disabled
                                    />
                                </div>
                                <div className='space-y-2'>
                                    <Label>Web Pages</Label>
                                    <Input
                                        value={
                                            Array.isArray(popup.webPageId)
                                                ? popup.webPageId
                                                      .map(
                                                          (page: any) =>
                                                              page.name
                                                      )
                                                      .join(", ")
                                                : typeof popup.webPageId ===
                                                    "object"
                                                  ? popup.webPageId.name
                                                  : ""
                                        }
                                        disabled
                                    />
                                </div>

                                <div className='space-y-2'>
                                    <Label>Status</Label>
                                    <Input
                                        value={
                                            popup.isActive
                                                ? "Active"
                                                : "Inactive"
                                        }
                                        disabled
                                    />
                                </div>
                                <div className='col-span-2 space-y-2'>
                                    <Label>Redirect Link</Label>
                                    <Input
                                        value={popup.redirectLink || ""}
                                        disabled
                                        className='w-full'
                                    />
                                </div>
                            </div>
                        </div>
                        <Tabs
                            value={lang}
                            onValueChange={(v) => setLang(v as "en" | "my")}
                        >
                            <TabsList className='mb-4'>
                                <TabsTrigger value='en'>English</TabsTrigger>
                                <TabsTrigger value='my'>Myanmar</TabsTrigger>
                            </TabsList>
                            <TabsContent value='en'>
                                <div className='space-y-4'>
                                    <div className='space-y-2'>
                                        <Label>Content (English)</Label>
                                        <Textarea
                                            value={enTranslation?.content}
                                            placeholder='Enter content in English'
                                            className='min-h-[100px] resize-none'
                                            disabled
                                        />
                                    </div>
                                </div>
                            </TabsContent>
                            <TabsContent value='my'>
                                <div className='space-y-4'>
                                    <div className='space-y-2'>
                                        <Label>Content (Myanmar)</Label>
                                        <Textarea
                                            value={myTranslation?.content}
                                            placeholder='Enter content in Myanmar'
                                            className='min-h-[100px] resize-none'
                                            disabled
                                        />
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
                        <Tabs
                            value={lang}
                            onValueChange={(v) => setLang(v as "en" | "my")}
                        >
                            <TabsList className='mb-4'>
                                <TabsTrigger value='en'>English</TabsTrigger>
                                <TabsTrigger value='my'>Myanmar</TabsTrigger>
                            </TabsList>
                            <TabsContent value='en'>
                                <div className='space-y-2'>
                                    <Label>Background Image (English)</Label>
                                    <div className='relative aspect-video w-full overflow-hidden rounded-xl'>
                                        <Image
                                            src={
                                                enTranslation?.backgroundImage ||
                                                ""
                                            }
                                            alt='Background Image'
                                            fill
                                            className='object-contain'
                                        />
                                    </div>
                                </div>
                            </TabsContent>
                            <TabsContent value='my'>
                                <div className='space-y-2'>
                                    <Label>Background Image (Myanmar)</Label>
                                    <div className='relative aspect-video w-full overflow-hidden rounded-xl'>
                                        <Image
                                            src={
                                                myTranslation?.backgroundImage ||
                                                ""
                                            }
                                            alt='Background Image'
                                            fill
                                            className='object-contain'
                                        />
                                    </div>
                                </div>
                            </TabsContent>
                        </Tabs>
                    </div>
                </div>
            </div>
        </div>
    );
}
