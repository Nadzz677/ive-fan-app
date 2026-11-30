import { Link } from "@tanstack/react-router";
import type { Member } from "@/types";
import { ArtworkImage } from "./ArtworkImage";

export function MemberCard({ member, compact = false }: { member: Member; compact?: boolean }) {
  return (
    <div className={compact ? "relative w-28 shrink-0 snap-start" : "cv-grid-card relative"}>
      <Link
        to="/members/$memberId"
        params={{ memberId: member.id }}
        aria-label={`Open ${member.name}'s profile`}
        className="press group relative block h-full overflow-hidden rounded-2xl border border-glass-border bg-surface shadow-[var(--shadow-card)] transition-shadow duration-300 hover:shadow-[var(--shadow-glow)] active:scale-[0.98]"
      >
        <div className={compact ? "aspect-[3/4.2]" : "aspect-[3/4.3]"}>
          <ArtworkImage
            src={member.image}
            alt={`${member.name} portrait artwork`}
            kind="member"
            loading="eager"
            fetchPriority="high"
            width={768}
            height={1024}
            className="object-top transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
        </div>

        {/* Subtle photocard inner frame & foil corner sheen */}
        <div
          className="photocard-foil pointer-events-none absolute inset-0 opacity-75"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-[5px] rounded-[0.8rem] border border-white/10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, color-mix(in oklab, var(--background) 92%, black) 0%, color-mix(in oklab, var(--background) 38%, transparent) 38%, transparent 65%)",
          }}
          aria-hidden="true"
        />

        <div
          className={
            compact ? "absolute inset-x-0 bottom-0 p-2.5" : "absolute inset-x-0 bottom-0 p-3"
          }
        >
          <p
            className={
              compact
                ? "font-editorial truncate text-sm font-semibold leading-tight"
                : "font-editorial truncate text-[1.05rem] font-semibold leading-tight sm:text-lg"
            }
          >
            {member.name}
          </p>
          <p className="mt-1 truncate font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
            {compact
              ? member.koreanName
              : `${member.koreanName} · ${member.position.split(",")[0]}`}
          </p>
        </div>
      </Link>
    </div>
  );
}
