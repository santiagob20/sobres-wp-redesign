"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { ProductArt } from "@/components/product-art";
import type { ArtKind } from "@/lib/site";

const TAP_PX = 8;
const mediaFooter = "flex h-9 shrink-0 items-center justify-center bg-[#f1f1f1]";

export function ProductMedia({
  art,
  image,
  images,
  imageAlt,
  label,
  href,
  className,
  zoomOnHover = false,
  videoCount = 0,
}: {
  art: ArtKind;
  image?: string;
  images?: { src: string; alt: string }[];
  imageAlt?: string;
  label: string;
  href?: string;
  className: string;
  zoomOnHover?: boolean;
  videoCount?: number;
}) {
  const photos = images?.length ? images : image ? [{ src: image, alt: imageAlt ?? label }] : [];
  const badge =
    videoCount > 0 && href ? (
      <Link
        href={`${href}#videos`}
        className="inline-flex h-6 items-center gap-1 rounded-full bg-white px-2.5 text-[11px] font-semibold text-brand transition hover:bg-brand hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <svg viewBox="0 0 12 12" aria-hidden="true" className="h-2.5 w-2.5 fill-current">
          <path d="M2.5 1.75v8.5L10 6 2.5 1.75Z" />
        </svg>
        <span>{videoCount === 1 ? "1 video" : `${videoCount} videos`}</span>
      </Link>
    ) : null;

  if (photos.length === 0) {
    return (
      <div className="flex flex-col">
        <Link
          href={href ?? "/productos"}
          className={`group block overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand ${className}`}
        >
          <div className={zoomOnHover ? "h-full transition duration-300 group-hover:scale-[1.03]" : "h-full"}>
            <ProductArt kind={art} />
          </div>
        </Link>
        <div className={mediaFooter} aria-hidden={!badge}>
          {badge}
        </div>
      </div>
    );
  }

  return (
    <ProductCarousel
      art={art}
      photos={photos}
      includeArt
      label={label}
      href={href}
      className={className}
      badge={badge}
    />
  );
}

function ProductCarousel({
  art,
  photos,
  includeArt,
  label,
  href,
  className,
  badge,
}: {
  art: ArtKind;
  photos: { src: string; alt: string }[];
  includeArt: boolean;
  label: string;
  href?: string;
  className: string;
  badge?: ReactNode;
}) {
  const slides = photos.length + (includeArt ? 1 : 0);
  const [index, setIndex] = useState(0);
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const tracking = useRef(false);
  const axis = useRef<"x" | "y" | null>(null);
  const startX = useRef(0);
  const startY = useRef(0);
  const moved = useRef(0);
  const suppressClick = useRef(false);

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    tracking.current = true;
    axis.current = null;
    moved.current = 0;
    startX.current = event.clientX;
    startY.current = event.clientY;
    setDragging(true);
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!tracking.current) return;
    const dx = event.clientX - startX.current;
    const dy = event.clientY - startY.current;
    if (!axis.current) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      axis.current = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (axis.current === "y") {
        tracking.current = false;
        setDragging(false);
        setOffset(0);
        return;
      }
      frame.current?.setPointerCapture(event.pointerId);
    }
    if (axis.current !== "x") return;
    moved.current = dx;
    const atStart = index === 0 && dx > 0;
    const atEnd = index === slides - 1 && dx < 0;
    setOffset(atStart || atEnd ? dx * 0.35 : dx);
  }

  function finish(event: ReactPointerEvent<HTMLDivElement>) {
    if (!tracking.current) return;
    const width = frame.current?.clientWidth ?? 1;
    const dx = moved.current;
    if (axis.current === "x" && Math.abs(dx) > Math.max(48, width * 0.18)) {
      const direction = dx < 0 ? 1 : -1;
      setIndex((current) => Math.min(slides - 1, Math.max(0, current + direction)));
    }
    if (Math.abs(dx) > TAP_PX) suppressClick.current = true;
    tracking.current = false;
    axis.current = null;
    moved.current = 0;
    setDragging(false);
    setOffset(0);
    if (frame.current?.hasPointerCapture(event.pointerId)) {
      frame.current.releasePointerCapture(event.pointerId);
    }
  }

  return (
    <div className="flex flex-col">
      <div
        ref={frame}
        className={`relative overflow-hidden touch-pan-y select-none ${className}`}
        role="region"
        aria-roledescription="carrusel"
        aria-label={`Fotos de ${label}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finish}
        onPointerCancel={finish}
        onClickCapture={(event) => {
          if (!suppressClick.current) return;
          event.preventDefault();
          event.stopPropagation();
          suppressClick.current = false;
        }}
      >
        <SlideFrame href={href}>
          <div
            className="flex h-full motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out motion-reduce:transition-none"
            style={{
              transform: `translate3d(calc(${-index * 100}% + ${offset}px), 0, 0)`,
              ...(dragging ? { transition: "none" } : {}),
            }}
          >
            {includeArt ? (
              <div className="h-full w-full shrink-0" aria-hidden={index !== 0}>
                <ProductArt kind={art} />
              </div>
            ) : null}
            {photos.map((photo, photoIndex) => {
              const slideIndex = photoIndex + (includeArt ? 1 : 0);
              return (
                <div
                  key={photo.src}
                  className="flex h-full w-full shrink-0 items-center bg-white"
                  aria-hidden={index !== slideIndex}
                >
                  <img src={photo.src} alt={photo.alt} draggable={false} className="h-full w-full object-contain" />
                </div>
              );
            })}
          </div>
        </SlideFrame>
      </div>
      <div className={`${mediaFooter} gap-2`}>
        <div className="flex items-center rounded-full bg-white px-1">
          {Array.from({ length: slides }, (_, dot) => (
            <button
              key={dot}
              type="button"
              aria-label={slideLabel(label, dot, includeArt, slides)}
              aria-current={index === dot ? "true" : undefined}
              className="grid h-6 w-6 place-items-center"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                setIndex(dot);
              }}
            >
              <span className={`block h-1.5 w-1.5 rounded-full ${index === dot ? "bg-brand" : "bg-brand/35"}`} />
            </button>
          ))}
        </div>
        {badge}
      </div>
    </div>
  );
}

function SlideFrame({ href, children }: { href?: string; children: ReactNode }) {
  const className =
    "absolute inset-0 block overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand";
  if (!href) return <div className={className}>{children}</div>;
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

function slideLabel(label: string, dot: number, includeArt: boolean, slides: number) {
  if (includeArt && dot === 0) return `Ver ilustración de ${label}`;
  if (includeArt && slides === 2) return `Ver foto de ${label}`;
  const photo = includeArt ? dot : dot + 1;
  return `Ver foto ${photo} de ${label}`;
}
