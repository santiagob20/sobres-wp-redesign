import { withBasePath } from "@/lib/seo";
import type { VideoItem } from "@/lib/site";

/** Renders a responsive 16:9 grid of muted product or workshop videos. */
export function VideoGallery({
  videos,
  title,
  description,
  id,
  muted = true,
  className = "border-t border-[#e4e4e4] bg-[#fafafa] py-12",
}: {
  videos: VideoItem[];
  title: string;
  description?: string;
  id?: string;
  muted?: boolean;
  className?: string;
}) {
  if (!videos.length) return null;

  return (
    <section id={id} className={`scroll-mt-24 ${className}`}>
      <div className="mx-auto max-w-[1280px] px-6 md:px-14">
        <h2 className="text-2xl font-bold md:text-3xl">{title}</h2>
        {description ? <p className="mt-2 max-w-2xl text-[#3c4650]">{description}</p> : null}
        <div className="mt-5 grid gap-6 md:grid-cols-2">
          {videos.map((video) => (
            <div key={video.src} className="overflow-hidden border border-[#e4e4e4] bg-black">
              <video
                controls
                muted={muted}
                playsInline
                preload="metadata"
                poster={video.poster ? withBasePath(video.poster) : undefined}
                aria-label={video.title}
                className="aspect-video w-full object-contain"
              >
                <source src={withBasePath(video.src)} type="video/mp4" />
              </video>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
