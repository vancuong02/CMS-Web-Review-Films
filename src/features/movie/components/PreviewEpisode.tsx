import VideoPlayer from "./VideoPlayer";
import { TMovieEpisode } from "@/services/movie.service";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

type TProps = {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    episodePreview: TMovieEpisode | null;
};

export default function PreviewEpisodeDialog({
    isOpen,
    setIsOpen,
    episodePreview
}: TProps) {
    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className='max-h-[95vh] w-[95vw] max-w-6xl min-w-[90vw] overflow-auto p-3 sm:min-w-[70vw] sm:p-6'>
                <DialogTitle className='mb-4 text-center sm:mb-6'>
                    <h2 className='line-clamp-2 text-xl font-bold sm:text-2xl md:text-3xl'>
                        {
                            episodePreview?.translations.find(
                                (item) => item.languageCode === "en"
                            )?.title
                        }
                    </h2>
                </DialogTitle>
                <div className='mx-auto aspect-video max-h-[50vh] w-full overflow-hidden rounded-lg sm:max-h-[60vh]'>
                    <VideoPlayer linkEmbed={episodePreview?.videoUrl || ""} />
                </div>
            </DialogContent>
        </Dialog>
    );
}
