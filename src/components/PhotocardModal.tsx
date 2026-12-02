import { useEffect, useRef } from "react";
import { Sparkles, X } from "lucide-react";
import type { Member } from "@/types";
import { ArtworkImage } from "./ArtworkImage";

interface PhotocardModalProps {
  member: Member | null;
  onClose: () => void;
}

export function PhotocardModal({ member, onClose }: PhotocardModalProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    if (!member) return;
    const handleBack = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("ive:android-back", handleBack);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("ive:android-back", handleBack);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [member, onClose]);

  if (!member) return null;

  const updateTilt = (clientX: number, clientY: number) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height) * 2 - 1));

    const rotateY = nx * 15;
    const rotateX = -ny * 15;
    card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.03, 1.03, 1.03)`;

    if (sheenRef.current) {
      const gx = ((nx + 1) * 50).toFixed(1);
      const gy = ((ny + 1) * 50).toFixed(1);
      sheenRef.current.style.opacity = "0.9";
      sheenRef.current.style.background = `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.45) 0%, color-mix(in oklab, var(--primary) 38%, transparent) 26%, color-mix(in oklab, var(--highlight) 30%, transparent) 52%, transparent 74%)`;
    }
  };

  const resetTilt = () => {
    draggingRef.current = false;
    if (cardRef.current) {
      cardRef.current.style.transform =
        "perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
    }
    if (sheenRef.current) {
      sheenRef.current.style.opacity = "0.25";
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${member.name} interactive photocard`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/80 p-6 backdrop-blur-xl animate-in fade-in duration-200"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close photocard"
        className="press fixed right-5 top-[calc(var(--safe-top)+0.75rem)] z-10 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-white/10 text-foreground backdrop-blur-xl"
      >
        <X size={18} />
      </button>

      <div
        ref={cardRef}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture?.(e.pointerId);
          updateTilt(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (e.pointerType === "mouse" || draggingRef.current) {
            updateTilt(e.clientX, e.clientY);
          }
        }}
        onPointerUp={resetTilt}
        onPointerCancel={resetTilt}
        onPointerLeave={resetTilt}
        style={{
          transform: "perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)",
          transition: draggingRef.current
            ? "none"
            : "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="relative aspect-[3/4.4] w-full max-w-[300px] touch-none select-none overflow-hidden rounded-[1.75rem] border border-white/25 bg-surface shadow-[0_28px_70px_-16px_rgba(0,0,0,0.85)] will-change-transform"
      >
        <ArtworkImage
          src={member.image}
          alt={`${member.name} photocard`}
          kind="member"
          width={768}
          height={1024}
          loading="eager"
          fetchPriority="high"
          className="h-full w-full object-cover object-top"
        />

        {/* Holographic Foil Overlay */}
        <div
          ref={sheenRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-screen transition-opacity duration-200"
          style={{ opacity: 0.25 }}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 rounded-[1.2rem] border border-white/20"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-36"
          style={{
            background:
              "linear-gradient(to top, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.4) 55%, transparent 100%)",
          }}
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.24em] text-primary">
            {member.position}
          </p>
          <p className="font-editorial mt-1 text-2xl font-semibold text-white">{member.name}</p>
          <p className="mt-0.5 font-mono text-[10px] text-white/70">{member.koreanName} · IVE</p>
        </div>
      </div>

      <p className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-white/75 backdrop-blur-md">
        <Sparkles size={12} className="text-primary" /> Drag or tilt to inspect holo foil
      </p>
    </div>
  );
}
