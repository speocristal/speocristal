"use client";

import { YoutubeVideosEditor as YoutubeVideosEditorBase } from "@/app/admin/_components/YoutubeVideosEditor";
import { NOUTATI_LIMITS } from "@/lib/noutati";

type YoutubeVideosEditorProps = {
  name: string;
  defaultValue?: string[];
};

export function YoutubeVideosEditor(props: YoutubeVideosEditorProps) {
  return <YoutubeVideosEditorBase {...props} maxVideos={NOUTATI_LIMITS.videouriYoutube} />;
}
