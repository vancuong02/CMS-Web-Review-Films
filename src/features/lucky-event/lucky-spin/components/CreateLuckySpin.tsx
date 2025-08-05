"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

import { Save } from "lucide-react";
import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger
} from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import luckySpinService from "@/services/lucky-spin.service";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { formSchemaLuckySpin, FormValuesLuckySpin } from "../schema";
import { Editor } from "@/components/ui/editor";

export default function CreateLuckySpin() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const router = useRouter();

    const form = useForm<FormValuesLuckySpin>({
        resolver: zodResolver(formSchemaLuckySpin),
        defaultValues: {
            name: [
                { name: "", languageCode: "en" },
                { name: "", languageCode: "my" }
            ],
            startTime: "",
            endTime: "",
            rules: [
                { description: "", languageCode: "en" },
                { description: "", languageCode: "my" }
            ]
        }
    });

    async function onSubmit(data: FormValuesLuckySpin) {
        setIsSubmitting(true);
        const formattedData = {
            ...data,
            startTime: format(new Date(data.startTime), "dd/MM/yyyy"),
            endTime: format(new Date(data.endTime), "dd/MM/yyyy")
        };
        try {
            await luckySpinService.addLuckySpin(formattedData);
            toast.success("Lucky spin created success");
            router.push("/lucky-event-management/lucky-spin?tab=lucky-spin");
        } catch (error) {
            toast.error("Failed to save lucky spin create");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className='text-lg'>
                    Lucky Spin Configuration
                </CardTitle>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className='space-y-6'
                    >
                        <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
                            <div className='space-y-6 rounded-md border p-4 shadow'>
                                <Tabs defaultValue='en'>
                                    <TabsList className='mb-2'>
                                        <TabsTrigger value='en'>
                                            English
                                        </TabsTrigger>
                                        <TabsTrigger value='my'>
                                            Myanmar
                                        </TabsTrigger>
                                    </TabsList>

                                    <TabsContent
                                        value='en'
                                        className='space-y-6'
                                    >
                                        <FormField
                                            control={form.control}
                                            name={`name.${form.watch("name").findIndex((d) => d.languageCode === "en")}.name`}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>
                                                        Name (English)
                                                        <span className='text-lg leading-0 text-red-500'>
                                                            *
                                                        </span>
                                                    </FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            placeholder='Enter lucky spin name'
                                                            {...field}
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name={`rules.${form.watch("rules").findIndex((d) => d.languageCode === "en")}.description`}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>
                                                        Rule Description
                                                        (English)
                                                        <span className='text-lg leading-0 text-red-500'>
                                                            *
                                                        </span>
                                                    </FormLabel>
                                                    <FormControl>
                                                        <Editor
                                                            value={field.value}
                                                            onChange={
                                                                field.onChange
                                                            }
                                                            placeholder='Enter rule description...'
                                                            size='sm'
                                                            toolbarOptions={{
                                                                bold: true,
                                                                italic: true,
                                                                alignLeft: true,
                                                                alignCenter:
                                                                    true,
                                                                alignRight:
                                                                    true,
                                                                undo: true,
                                                                redo: true
                                                            }}
                                                            className='min-h-[200px] resize-none'
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </TabsContent>

                                    <TabsContent
                                        value='my'
                                        className='space-y-6'
                                    >
                                        <FormField
                                            control={form.control}
                                            name={`name.${form.watch("name").findIndex((d) => d.languageCode === "my")}.name`}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>
                                                        Name (Myanmar)
                                                        <span className='text-lg leading-0 text-red-500'>
                                                            *
                                                        </span>
                                                    </FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            placeholder='Enter lucky spin name'
                                                            {...field}
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name={`rules.${form.watch("rules").findIndex((d) => d.languageCode === "my")}.description`}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>
                                                        Rule Description
                                                        (Myanmar)
                                                        <span className='text-lg leading-0 text-red-500'>
                                                            *
                                                        </span>
                                                    </FormLabel>
                                                    <FormControl>
                                                        <Editor
                                                            value={field.value}
                                                            onChange={
                                                                field.onChange
                                                            }
                                                            placeholder='Enter rule description...'
                                                            size='sm'
                                                            toolbarOptions={{
                                                                bold: true,
                                                                italic: true,
                                                                alignLeft: true,
                                                                alignCenter:
                                                                    true,
                                                                alignRight:
                                                                    true,
                                                                undo: true,
                                                                redo: true
                                                            }}
                                                            className='min-h-[300px] resize-none'
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </TabsContent>
                                </Tabs>
                            </div>
                            <div className='space-y-6 rounded-md border p-4 shadow'>
                                <FormField
                                    control={form.control}
                                    name='startTime'
                                    render={({ field }) => (
                                        <FormItem className='flex flex-col'>
                                            <FormLabel>
                                                Start Time
                                                <span className='text-lg leading-0 text-red-500'>
                                                    *
                                                </span>
                                            </FormLabel>
                                            <Popover>
                                                <PopoverTrigger asChild>
                                                    <FormControl>
                                                        <Button
                                                            variant={"outline"}
                                                            className={cn(
                                                                "w-full pl-3 text-left font-normal",
                                                                !field.value &&
                                                                    "text-muted-foreground"
                                                            )}
                                                        >
                                                            {field.value ? (
                                                                format(
                                                                    new Date(
                                                                        field.value
                                                                    ),
                                                                    "PPP"
                                                                )
                                                            ) : (
                                                                <span>
                                                                    Pick a date
                                                                </span>
                                                            )}
                                                            <CalendarIcon className='ml-auto h-4 w-4 opacity-50' />
                                                        </Button>
                                                    </FormControl>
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
                                                                const currentDate =
                                                                    new Date(
                                                                        date
                                                                    );
                                                                currentDate.setHours(
                                                                    0,
                                                                    0,
                                                                    0,
                                                                    0
                                                                );
                                                                field.onChange(
                                                                    currentDate.toISOString()
                                                                );
                                                            }
                                                        }}
                                                        initialFocus
                                                    />
                                                </PopoverContent>
                                            </Popover>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name='endTime'
                                    render={({ field }) => (
                                        <FormItem className='flex flex-col'>
                                            <FormLabel>
                                                End Time
                                                <span className='text-lg leading-0 text-red-500'>
                                                    *
                                                </span>
                                            </FormLabel>
                                            <Popover>
                                                <PopoverTrigger asChild>
                                                    <FormControl>
                                                        <Button
                                                            variant={"outline"}
                                                            className={cn(
                                                                "w-full pl-3 text-left font-normal",
                                                                !field.value &&
                                                                    "text-muted-foreground"
                                                            )}
                                                        >
                                                            {field.value ? (
                                                                format(
                                                                    new Date(
                                                                        field.value
                                                                    ),
                                                                    "PPP"
                                                                )
                                                            ) : (
                                                                <span>
                                                                    Pick a date
                                                                </span>
                                                            )}
                                                            <CalendarIcon className='ml-auto h-4 w-4 opacity-50' />
                                                        </Button>
                                                    </FormControl>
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
                                                                const currentDate =
                                                                    new Date(
                                                                        date
                                                                    );
                                                                currentDate.setHours(
                                                                    23,
                                                                    59,
                                                                    59,
                                                                    999
                                                                );
                                                                field.onChange(
                                                                    currentDate.toISOString()
                                                                );
                                                            }
                                                        }}
                                                        initialFocus
                                                    />
                                                </PopoverContent>
                                            </Popover>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </div>

                        <div className='flex justify-end'>
                            <Button
                                type='submit'
                                className='px-8'
                                disabled={isSubmitting}
                            >
                                <Save className='mr-1 h-3 w-3' />
                                Save
                            </Button>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}
