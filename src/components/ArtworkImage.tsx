import { useEffect, useRef, useState } from "react";
import { Disc3, Music, Sparkles, User } from "lucide-react";
import { sanitizeHttpsUrl } from "@/lib/url-security";
import { cn } from "@/lib/utils";

export interface ArtworkImageProps {
  src?: string | null;
  alt: string;
  kind?: "album" | "member" | "song" | "news";
  className?: string;
  containerClassName?: string;
  width?: number;
  height?: number;
  loading?: "lazy" | "eager";
  fetchPriority?: "high" | "low" | "auto";
  fallbackIconSize?: number;
  showEmptyLabel?: boolean;
}

export function ArtworkImage({
  src,
  alt,
  kind = "album",
  className,
  containerClassName,
  width = 1024,
  height = 1024,
  loading = "lazy",
  fetchPriority = "auto",
  fallbackIconSize,
  showEmptyLabel = false,
}: ArtworkImageProps) {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const safeSrc = sanitizeHttpsUrl(src, { allowRelative: true });

  // Reset error & loaded states if URL changes, and skip shimmer immediately if cached
  useEffect(() => {
    setHasError(false);
    const el = imgRef.current;
    setIsLoaded(Boolean(el && el.complete && el.naturalWidth > 0));
  }, [safeSrc]);

  const hasValidImage = Boolean(safeSrc && !hasError);

  if (hasValidImage && safeSrc) {
    return (
      <div className="relative h-full w-full overflow-hidden">
        {!isLoaded && (
          <div
            aria-hidden="true"
            className="artwork-shimmer pointer-events-none absolute inset-0"
          />
        )}
        <img
          ref={imgRef}
          src={safeSrc}
          alt={alt}
          width={width}
          height={height}
          loading={loading}
          fetchPriority={fetchPriority}
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setIsLoaded(true)}
          onError={() => setHasError(true)}
          className={cn(
            "h-full w-full object-cover transition-opacity duration-300",
            isLoaded ? "opacity-100" : "opacity-0",
            className,
          )}
        />
      </div>
    );
  }

  // Clean neutral empty artwork state (NO placeholder/AI artwork)
  const defaultIconSize =
    fallbackIconSize ?? (kind === "member" ? 34 : kind === "news" ? 22 : kind === "song" ? 20 : 28);

  return (
    <div
      className={cn(
        "flex h-full w-full flex-col items-center justify-center bg-card/60 text-muted-foreground/40 select-none",
        containerClassName,
      )}
      aria-label={alt}
    >
      {kind === "member" ? (
        <User size={defaultIconSize} strokeWidth={1.5} className="text-muted-foreground/35" />
      ) : kind === "news" ? (
        <Sparkles size={defaultIconSize} strokeWidth={1.5} className="text-muted-foreground/35" />
      ) : kind === "song" ? (
        <Music size={defaultIconSize} strokeWidth={1.5} className="text-muted-foreground/35" />
      ) : (
        <Disc3 size={defaultIconSize} strokeWidth={1.5} className="text-muted-foreground/35" />
      )}
      {showEmptyLabel && (
        <span className="mt-2 text-[10px] font-mono uppercase tracking-widest text-muted-foreground/40">
          No Artwork
        </span>
      )}
    </div>
  );
}
