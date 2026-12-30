"use client";

import { useState } from "react";
import {
  INTRO_VIDEO_THUMBNAIL,
  INTRO_VIDEO_TITLE,
  introVideoEmbedSrc,
} from "@/site/data/intro-video";

const IFRAME_ALLOW =
  "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";

export default function ClickToPlayVideo({ label }: { label: string }) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <iframe
        src={introVideoEmbedSrc(true)}
        title={label}
        className="h-full w-full"
        allow={IFRAME_ALLOW}
        allowFullScreen
      />
    );
  }

  return (
    <button
      type="button"
      className="relative block h-full w-full cursor-pointer overflow-hidden bg-black"
      onClick={() => setPlaying(true)}
      aria-label={`Play video: ${label}`}
    >
      {/* YouTube's thumbnail host is outside the app image loader. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={INTRO_VIDEO_THUMBNAIL}
        alt=""
        width={480}
        height={360}
        className="h-full w-full object-cover"
      />
      <span className="absolute inset-0 flex items-center justify-center bg-black/35">
        <span className="flex h-[6.4rem] w-[6.4rem] items-center justify-center rounded-full bg-white/95 text-[2.4rem] text-black shadow-md">
          ▶
        </span>
      </span>
      <span className="sr-only">{INTRO_VIDEO_TITLE}</span>
    </button>
  );
}
