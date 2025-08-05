"use client";

import { useEffect, useState } from "react";
import { Breadcrumbs } from "../breadcrumbs";
import SearchInput from "../search-input";
import { ThemeSelector } from "../theme-selector";
import { Separator } from "../ui/separator";
import { SidebarTrigger } from "../ui/sidebar";
import { ModeToggle } from "./ThemeToggle/theme-toggle";
import { UserNav } from "./user-nav";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from "../ui/dropdown-menu";
import { Button } from "../ui/button";
import { ChevronDown } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";

type Language = {
    code: string;
    name: string;
    flag: string;
};

// Constants
const LANGUAGES: Language[] = [
    { code: "en", name: "English", flag: "/images/flags/en.png" },
    { code: "my", name: "မြန်မာဘာသာ", flag: "/images/flags/my.png" }
];

const LANGUAGE_COOKIE_KEY = "NEXT_LOCALE";

const LanguageSelector = () => {
    const [locale, setLocale] = useState("en");

    useEffect(() => {
        const stored = localStorage.getItem(LANGUAGE_COOKIE_KEY);
        if (stored) setLocale(stored);

        const onStorage = (e: StorageEvent) => {
            if (e.key === LANGUAGE_COOKIE_KEY && e.newValue) {
                setLocale(e.newValue);
            }
        };
        window.addEventListener("storage", onStorage);
        return () => window.removeEventListener("storage", onStorage);
    }, []);

    const handleLanguageChange = (newLocale: string) => {
        setLocale(newLocale);
        localStorage.setItem(LANGUAGE_COOKIE_KEY, newLocale);
        window.dispatchEvent(new Event("locale-change"));
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant='ghost'
                    className='flex items-center gap-2 px-3 text-white hover:bg-white/10'
                >
                    <Image
                        src={
                            LANGUAGES.find((lang) => lang.code === locale)
                                ?.flag || ""
                        }
                        alt={
                            LANGUAGES.find((lang) => lang.code === locale)
                                ?.name || ""
                        }
                        width={24}
                        height={24}
                        className='rounded-sm'
                    />
                    <ChevronDown size={16} className='opacity-50' />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align='end'
                className='w-40 border border-neutral-800 bg-[#181818]'
            >
                {LANGUAGES.map((lang) => (
                    <DropdownMenuItem
                        key={lang.code}
                        onClick={() => handleLanguageChange(lang.code)}
                        className={`flex cursor-pointer items-center gap-2 px-4 py-2 text-sm transition-colors ${
                            locale === lang.code
                                ? "bg-primary/10 text-primary font-medium"
                                : "text-neutral-300 hover:bg-neutral-800"
                        }`}
                    >
                        <Image
                            src={lang.flag}
                            alt={lang.name}
                            width={24}
                            height={24}
                            className='rounded-sm'
                        />
                        {lang.name}
                        {locale === lang.code && (
                            <svg
                                width='16'
                                height='16'
                                viewBox='0 0 24 24'
                                fill='none'
                                className='ml-auto'
                            >
                                <path
                                    d='M20 6L9 17L4 12'
                                    stroke='currentColor'
                                    strokeWidth='2'
                                    strokeLinecap='round'
                                    strokeLinejoin='round'
                                />
                            </svg>
                        )}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
};

export default function Header() {
    return (
        <header className='flex h-16 shrink-0 items-center justify-between gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12'>
            <div className='flex items-center gap-2 px-4'>
                <SidebarTrigger className='-ml-1' />

                <Separator orientation='vertical' className='mr-2 h-4' />
                {/* <div className='hidden md:flex'>
                    <Breadcrumbs />
                </div> */}
            </div>

            <div className='flex items-center gap-2 px-4'>
                <div className='hidden md:flex'>
                    <SearchInput />
                </div>
                {/* Language Selector */}
                {/* <LanguageSelector /> */}

                <UserNav />
                <ModeToggle />
                <ThemeSelector />
            </div>
        </header>
    );
}
