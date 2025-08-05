"use client";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { Separator } from "@/components/ui/separator";
import PageContainer from "@/components/layout/page-container";
import TMDBDialog from "@/features/movie/components/TMDBDialog";
import MovieListPage from "@/features/movie/tables/movie-list";
import ProtectedPage from "@/components/ProtectedPage";
import { PERMISSIONS } from "@/config/permissions";
import ProtectedRole from "@/components/ProtectedRole";

export default function MoviePortalSettings() {
    const [openImporttmdb, setOpenImportTmdb] = useState(false);
    const [openConfigTmdb, setOpenConfigTmdb] = useState(false);

    return (
        <ProtectedPage pageData={PERMISSIONS.MovieManagement}>
            <PageContainer scrollable={false}>
                <div className='flex flex-1 flex-col space-y-4'>
                    <div className='space-y-2'>
                        <div className='flex items-start justify-between'>
                            <Heading
                                title='Manage Movies'
                                description='View and manage movie information'
                            />

                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button>
                                        Add New{" "}
                                        <ChevronDown className='h-4 w-4' />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                    {/* Add new movie */}
                                    <ProtectedRole
                                        id={
                                            PERMISSIONS.MovieManagement.roles
                                                .create
                                        }
                                    >
                                        <Link href='/movie-management/new'>
                                            <DropdownMenuItem>
                                                Config
                                            </DropdownMenuItem>
                                        </Link>
                                    </ProtectedRole>

                                    <ProtectedRole
                                        id={
                                            PERMISSIONS.MovieManagement.roles
                                                .importTmdb
                                        }
                                    >
                                        <DropdownMenuItem
                                            onClick={() =>
                                                setOpenImportTmdb(true)
                                            }
                                        >
                                            Import TMDB
                                        </DropdownMenuItem>
                                    </ProtectedRole>

                                    {/* Import TMDB TV */}
                                    <ProtectedRole
                                        id={
                                            PERMISSIONS.MovieManagement.roles
                                                .importTmdbTv
                                        }
                                    >
                                        <DropdownMenuItem
                                            onClick={() =>
                                                setOpenConfigTmdb(true)
                                            }
                                        >
                                            Import TMDB TV
                                        </DropdownMenuItem>
                                    </ProtectedRole>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                        <Separator />
                    </div>

                    <ProtectedRole id={PERMISSIONS.MovieManagement.roles.view}>
                        <MovieListPage />
                    </ProtectedRole>
                </div>
                <TMDBDialog
                    open={openImporttmdb}
                    onClose={() => setOpenImportTmdb(false)}
                    title='Import TMDB'
                    description='Enter a TMDB movie ID to automatically import and populate movie details'
                />

                <TMDBDialog
                    open={openConfigTmdb}
                    onClose={() => setOpenConfigTmdb(false)}
                    title='Import TMDB TV'
                    isConfigTmdb={true}
                    description='Enter a TV series ID from TMDB to automatically import and populate series information'
                />
            </PageContainer>
        </ProtectedPage>
    );
}
