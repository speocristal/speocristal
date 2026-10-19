import { DownloadIcon, FileTextIcon } from "lucide-react";
import { Button } from "@/components/admin-ui/button";
import { isPesteraClubMediaPdf } from "@/lib/pesteri-club-fisa";
import {
  pesteraClubMediaDownloadFilename,
  pesteraClubMediaDownloadHref,
} from "@/lib/pesteri-club-fisa-download";

type PesteraClubFileGalleryProps = {
  urls: string[];
  downloadBasename: string;
  singleImageClassName?: string;
};

export function PesteraClubFileGallery({
  urls,
  downloadBasename,
  singleImageClassName = "max-h-[min(32rem,70vh)] w-full object-contain",
}: PesteraClubFileGalleryProps) {
  if (urls.length === 0) {
    return null;
  }

  return (
    <ul
      className={
        urls.length === 1
          ? "grid grid-cols-1 gap-3"
          : "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
      }
    >
      {urls.map((url, index) => {
        const downloadHref = pesteraClubMediaDownloadHref(url);
        const downloadName = pesteraClubMediaDownloadFilename(url, index, downloadBasename);
        return (
          <li key={url} className="overflow-hidden rounded-md border bg-muted">
            {isPesteraClubMediaPdf(url) ? (
              <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 px-2 py-4">
                <FileTextIcon className="size-8 text-muted-foreground" />
                <span className="text-sm font-medium">PDF {index + 1}</span>
              </div>
            ) : (
              <a href={url} target="_blank" rel="noopener noreferrer" className="block">
                {/* eslint-disable-next-line @next/next/no-img-element -- previzualizare admin */}
                <img
                  src={url}
                  alt={`${downloadBasename} ${index + 1}`}
                  className={
                    urls.length === 1
                      ? singleImageClassName
                      : "aspect-[4/3] w-full object-contain"
                  }
                />
              </a>
            )}
            <div className="border-t border-border/60 bg-background/80 px-3 py-2">
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={<a href={downloadHref} download={downloadName} />}
              >
                <DownloadIcon />
                Descarcă
              </Button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
