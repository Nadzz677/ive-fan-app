import { useEffect, useRef, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { Pause, Play, SkipForward } from "lucide-react";
import { trackDuration } from "@/data/albums";
import { useCatalog } from "@/lib/catalog";
import { triggerHaptic } from "@/lib/haptics";
import { usePlayerControls, usePlayerProgress } from "@/lib/player";
import { STUDIO_ROUTE_PATH } from "@/lib/studio-route";
import { cn } from "@/lib/utils";
import { ArtworkImage } from "./ArtworkImage";
import { CurvedProgress } from "./CurvedProgress";
import { FavoriteButton } from "./FavoriteButton";

const SWIPE_THRESHOLD = 45;

function DockedProgressBar({
  fallbackDuration,
  onSeek,
}: {
  fallbackDuration: number;
  onSeek: (sec: number) => void;
}) {
  const { progress, effectiveDuration } = usePlayerProgress();
  const total = effectiveDuration || fallbackDuration;
  return <CurvedProgress progress={progress} total={total} onSeek={onSeek} variant="docked" />;
}

export function MusicPlayer() {
  const { currentTrack, isPlaying, expanded, toggle, next, previous, seek, setExpanded } =
    usePlayerControls();

  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [dragX, setDragX] = useState(0);
  const [swiping, setSwiping] = useState(false);
  // Delay disabling pointer-events after expanding so mobile's synthesized `click` event
  // hits this container (and gets swallowed) instead of passing through to cards underneath!
  const [allowPointerThrough, setAllowPointerThrough] = useState(false);

  const startX = useRef<number | null>(null);
  const startY = useRef<number | null>(null);
  const didSwipeRef = useRef(false);
  const lastExpandToggleRef = useRef<number>(0);

  useEffect(() => {
    if (expanded) {
      const id = window.setTimeout(() => setAllowPointerThrough(true), 320);
      return () => window.clearTimeout(id);
    }
    setAllowPointerThrough(false);
    return undefined;
  }, [expanded]);

  const { getAlbum, getTrackArtwork } = useCatalog();

  if (!currentTrack || pathname.startsWith(STUDIO_ROUTE_PATH)) return null;

  const album = getAlbum(currentTrack.albumId);
  const fallbackDuration = trackDuration(currentTrack);

  const handlePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, [role="slider"], input, a')) {
      return;
    }
    if (e.button !== 0 && e.pointerType === "mouse") return;
    startX.current = e.clientX;
    startY.current = e.clientY;
    didSwipeRef.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (startX.current === null || startY.current === null) return;
    const deltaX = e.clientX - startX.current;
    const deltaY = e.clientY - startY.current;

    if (!swiping && Math.abs(deltaX) > 10 && Math.abs(deltaX) > Math.abs(deltaY) * 1.3) {
      setSwiping(true);
      didSwipeRef.current = true;
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }

    if (swiping) {
      e.stopPropagation();
      setDragX(deltaX);
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    e.stopPropagation();
    if (startX.current === null) return;

    if (swiping) {
      if (dragX > SWIPE_THRESHOLD) {
        next();
      } else if (dragX < -SWIPE_THRESHOLD) {
        previous();
      }
    }

    startX.current = null;
    startY.current = null;
    setSwiping(false);
    setDragX(0);
  };

  const handleSurfaceClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();

    if (didSwipeRef.current) {
      didSwipeRef.current = false;
      return;
    }

    const target = e.target as HTMLElement | null;
    if (target?.closest('button, [role="slider"], input, a')) {
      return;
    }

    lastExpandToggleRef.current = Date.now();
    setExpanded(true);
  };

  const visualTranslate = Math.max(-50, Math.min(50, dragX * 0.35));

  return (
    <div
      className="fixed inset-x-0 bottom-[4.35rem] z-40 px-3.5 transition-opacity duration-200"
      style={{
        opacity: expanded ? 0 : 1,
        pointerEvents: expanded && allowPointerThrough ? "none" : "auto",
      }}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onClick={handleSurfaceClick}
        style={{
          transform: `translateX(${visualTranslate}px)`,
          transition: swiping ? "none" : "transform 0.28s var(--ease-spring)",
        }}
        className={cn(
          "glass-panel relative mx-auto max-w-md cursor-pointer select-none overflow-hidden rounded-[20px] border border-white/15 px-3 pt-2.5 pb-1 touch-pan-y transition-shadow",
          swiping && "ring-1 ring-primary/50 shadow-lg",
        )}
      >
        {/* Subtle internal ambient aura behind the mini player */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 -bottom-2 h-6 opacity-35 blur-xl"
          style={{
            background:
              "linear-gradient(90deg, var(--primary) 0%, oklch(0.76 0.23 330) 45%, var(--accent) 80%, var(--highlight) 100%)",
          }}
        />

        <div className="relative flex items-center gap-3">
          {/* Rounded-square album cover */}
          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-[10px] border border-white/15 bg-surface shadow-md">
            <ArtworkImage
              src={getTrackArtwork(currentTrack)}
              alt={`${currentTrack.title} artwork`}
              kind="song"
              loading="lazy"
              width={80}
              height={80}
              className="h-full w-full object-cover"
            />
          </div>

          {/* Clean 2-Line Title + Artist • Album */}
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-bold leading-tight tracking-tight text-foreground">
              {currentTrack.title}
            </p>
            <p className="mt-0.5 truncate text-[10px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
              {currentTrack.artist ?? "IVE"} • {album?.title ?? "IVE Archive"}
            </p>
          </div>

          {/* Right Controls: Favorite, Circular Play/Pause, Next */}
          <div
            className="flex shrink-0 items-center gap-1.5"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <div onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()}>
              <FavoriteButton kind="song" id={currentTrack.id} size="sm" />
            </div>

            <button
              type="button"
              aria-label={isPlaying ? "Pause" : "Play"}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                if (expanded || Date.now() - lastExpandToggleRef.current < 320) return;
                triggerHaptic("light");
                toggle();
              }}
              className="press grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-white/12 text-foreground shadow-sm backdrop-blur-md transition-colors hover:bg-white/20 hover:text-primary"
            >
              {isPlaying ? (
                <Pause size={16} className="fill-current" />
              ) : (
                <Play size={16} className="ml-0.5 fill-current" />
              )}
            </button>

            <button
              type="button"
              aria-label="Next track"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                triggerHaptic("light");
                next();
              }}
              className="press grid h-8 w-8 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
            >
              <SkipForward size={16} />
            </button>
          </div>
        </div>

        {/* Flush Curly Glowing Aura Progress Seam between Mini Player and BottomNav */}
        <div
          className="relative -mx-0.5 mt-1.5"
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <DockedProgressBar fallbackDuration={fallbackDuration} onSeek={seek} />
        </div>
      </div>
    </div>
  );
}
