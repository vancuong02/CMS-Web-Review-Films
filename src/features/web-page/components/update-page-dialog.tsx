import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage
} from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import pageService, { IPageRes } from "@/services/page.service";
import { toast } from "sonner";
import { TreeNode, TreeSelect } from "@/components/ui/tree-select";
import { formSchema, PageFormValues } from "../schema";
import { Switch } from "@/components/ui/switch";
import { Save, X } from "lucide-react";

interface Props {
    open: boolean;
    onClose: () => void;
    page: IPageRes;
    categories: TreeNode[];
    fetchWebPages: () => Promise<void>;
}

export default function UpdatePageDialog({
    page,
    open,
    onClose,
    categories,
    fetchWebPages
}: Props) {
    const form = useForm<PageFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            slug: page.slug,
            isActive: page.isActive,
            displayOnMenu: page.displayOnMenu,
            category: page.code,
            name: {
                en:
                    page.webPageTranslation?.find((l) => l.langCode === "en")
                        ?.name || "",
                my:
                    page.webPageTranslation?.find((l) => l.langCode === "my")
                        ?.name || ""
            }
        }
    });

    const onSubmit = async (values: PageFormValues) => {
        try {
            const pageBody = {
                slug: values.slug,
                isActive: values.isActive,
                displayOnMenu: values.displayOnMenu,
                isDefaultPage: page.isDefaultPage,
                code: values.category,
                languages: [
                    {
                        name: values.name.en,
                        code: "en"
                    },
                    {
                        name: values.name.my,
                        code: "my"
                    }
                ]
            };
            await pageService.updatePage(page.id, pageBody);
            onClose();
            await fetchWebPages();
            toast.success("Page updated successfully");
        } catch (error) {
            toast.error((error as any).message || "Error update page");
        }
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Update page</DialogTitle>
                    <DialogDescription>
                        Update page with multi-language support.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className='space-y-4'
                    >
                        <Tabs defaultValue='english' className='w-full'>
                            <TabsList className='grid w-fit grid-cols-2'>
                                <TabsTrigger value='english'>
                                    English
                                </TabsTrigger>
                                <TabsTrigger value='myanmar'>
                                    Myanmar
                                </TabsTrigger>
                            </TabsList>
                            <TabsContent value='english' className='mt-4'>
                                <FormField
                                    control={form.control}
                                    name='name.en'
                                    render={({ field }) => (
                                        <FormItem>
                                            <div className='flex items-center gap-1'>
                                                <FormLabel>
                                                    Name (English)
                                                </FormLabel>
                                                <span className='text-lg leading-0 text-red-500'>
                                                    *
                                                </span>
                                            </div>
                                            <FormControl>
                                                <Input
                                                    {...field}
                                                    placeholder='Enter name English'
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </TabsContent>
                            <TabsContent value='myanmar' className='mt-4'>
                                <FormField
                                    control={form.control}
                                    name='name.my'
                                    render={({ field }) => (
                                        <FormItem>
                                            <div className='flex items-center gap-1'>
                                                <FormLabel>
                                                    Name (Myanmar)
                                                </FormLabel>
                                                <span className='text-lg leading-0 text-red-500'>
                                                    *
                                                </span>
                                            </div>
                                            <FormControl>
                                                <Input
                                                    {...field}
                                                    placeholder='Enter name Myanmar'
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </TabsContent>
                        </Tabs>

                        {/* Catedory */}
                        <FormField
                            control={form.control}
                            name='category'
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Category</FormLabel>

                                    <FormControl>
                                        <TreeSelect
                                            data={categories}
                                            value={field.value}
                                            onValueChange={field.onChange}
                                            placeholder='Select category'
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />

                        {/* Slug */}
                        <FormField
                            control={form.control}
                            name='slug'
                            render={({ field }) => (
                                <FormItem>
                                    <div className='flex items-center gap-1'>
                                        <FormLabel>Slug</FormLabel>
                                        <span className='text-lg leading-0 text-red-500'>
                                            *
                                        </span>
                                    </div>
                                    <FormControl>
                                        <Input
                                            placeholder='Enter slug'
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name='displayOnMenu'
                            render={({ field }) => (
                                <FormItem className='flex items-center justify-between rounded-lg border p-4'>
                                    <div className='space-y-0.5'>
                                        <FormLabel className='text-base'>
                                            Show on menu
                                        </FormLabel>
                                        <FormDescription>
                                            Show this page on main menu
                                        </FormDescription>
                                    </div>
                                    <FormControl>
                                        <Switch
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />

                        <div className='flex justify-end gap-2'>
                            <Button
                                type='button'
                                variant='outline'
                                onClick={onClose}
                            >
                                <X className='h-3 w-3' /> Cancel
                            </Button>
                            <Button type='submit'>
                                <Save className='h-3 w-3' />
                                Save
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
