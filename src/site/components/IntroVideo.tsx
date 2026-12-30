// sec03 widget 70502ce: same YouTube id as /home's VideoEmbed, 16:9
import type { TokenSource } from "@/server/content/interpolate";
import { t } from "@/server/content/interpolate";
import ClickToPlayVideo from "./ClickToPlayVideo";

const IFRAME_ALLOW =
  "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";

export default function IntroVideo({
  bits,
  clickToPlay = false,
  label,
}: {
  bits: TokenSource;
  clickToPlay?: boolean;
  label?: string;
}) {
  const title =
    label ?? t("Book Your House Cleaning with Ivy Cleans | {city}’s Top Cleaning Service", bits);

  if (clickToPlay) {
    return (
      <div className="aspect-video w-full">
        <ClickToPlayVideo label={title} />
      </div>
    );
  }

  return (
    <div className="aspect-video w-full">
      <iframe
        src="https://www.youtube.com/embed/OBgUjubbP88?start=1"
        title={title}
        className="h-full w-full"
        loading="lazy"
        // Standard YouTube iframe embed `allow` list — not reference-derived (the live
        // widget's src/allow attrs are never present in static HTML; see above).
        allow={IFRAME_ALLOW}
        allowFullScreen
      />
    </div>
  );
}
