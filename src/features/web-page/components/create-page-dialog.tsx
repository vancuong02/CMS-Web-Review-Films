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
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import pageService from "@/services/page.service";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TreeNode, TreeSelect } from "@/components/ui/tree-select";
import { Switch } from "@/components/ui/switch";
import { formSchema, PageFormValues } from "../schema";
import { Save, X } from "lucide-react";

interface CreatePageDialogProps {
    open: boolean;
    length: number;
    onClose: () => void;
    categories: TreeNode[];
    fetchWebPages: () => Promise<void>;
}

export default function CreatePageDialog({
    open,
    onClose,
    categories,
    fetchWebPages
}: CreatePageDialogProps) {
    const form = useForm<PageFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            slug: "",
            isActive: 0,
            displayOnMenu: false,
            category: "",
            name: {
                en: "",
                my: ""
            }
        }
    });

    const onSubmit = async (values: PageFormValues) => {
        try {
            const pageBody = {
                slug: values.slug,
                isActive: values.isActive,
                displayOnMenu: values.displayOnMenu,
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

            // console.log("pageBody", pageBody);

            await pageService.createPage(pageBody);
            onClose();
            form.reset();
            await fetchWebPages();
            toast.success("Page created successfully");
        } catch (error) {
            toast.error((error as any).message || "Error create page");
        }
    };

    const handleClose = () => {
        form.reset();
        onClose();
    };

    // console.log("ERRPR", form.formState.errors);

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className='max-h-screen overflow-auto'>
                <DialogHeader>
                    <DialogTitle>Add new page</DialogTitle>
                    <DialogDescription>
                        Create a new page with multi-language support.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form
                        className='space-y-6'
                        onSubmit={form.handleSubmit(onSubmit)}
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
                                onClick={handleClose}
                            >
                                <X className='h-3 w-3' /> Cancel
                            </Button>
                            <Button type='submit'>
                                {" "}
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
