"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { CalendarDays, MapPin, Trophy, Users, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import type { EventCard } from "@/data/school";

type FeaturedEventCardProps = {
  event: EventCard;
};

export function FeaturedEventCard({ event }: FeaturedEventCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => closeButtonRef.current?.focus(), 40);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setIsOpen(false);
        return;
      }
      if (e.key === "Tab") {
        const container = dialogRef.current;
        if (!container) return;
        const focusable = container.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
      window.clearTimeout(focusTimer);
      triggerRef.current?.focus();
    };
  }, [isOpen]);

  const detailRows: { icon: typeof CalendarDays; label: string; value: string }[] = [
    { icon: CalendarDays, label: "Date", value: event.date },
    ...(event.venue
      ? [{ icon: MapPin, label: "Venue", value: event.venue }]
      : []),
    ...(event.category
      ? [{ icon: Trophy, label: "Category", value: event.category }]
      : []),
    ...(event.audience
      ? [{ icon: Users, label: "For", value: event.audience }]
      : []),
  ];

  return (
    <article className="overflow-hidden rounded-[32px] border border-primary/10 bg-white shadow-soft">
      <div className="grid gap-0 lg:grid-cols-[0.85fr,1.15fr]">
        {/* Poster */}
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={`View full ${event.title} poster`}
          className="group relative block bg-light-bg focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <div className="relative aspect-[1199/1312] w-full">
            {event.poster ? (
              <Image
                src={event.poster}
                alt={event.posterAlt ?? `${event.title} poster`}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                priority
                className="object-contain transition duration-300 group-hover:scale-[1.02]"
              />
            ) : null}
          </div>
          <span className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-primary/85 px-4 py-1.5 text-xs font-semibold text-white opacity-0 transition group-hover:opacity-100">
            Tap to view poster
          </span>
        </button>

        {/* Details */}
        <div className="p-6 sm:p-8 lg:p-10">
          <Badge className="bg-accent/15 text-accent">Upcoming Event</Badge>
          <h3 className="mt-5 font-heading text-2xl font-bold leading-tight text-primary sm:text-3xl">
            {event.title}
          </h3>
          {event.organizer ? (
            <p className="mt-2 text-sm font-medium text-subtext">
              Organized by {event.organizer}
            </p>
          ) : null}

          <dl className="mt-6 grid gap-3 sm:grid-cols-2">
            {detailRows.map((row) => {
              const Icon = row.icon;
              return (
                <div
                  key={row.label}
                  className="flex items-start gap-3 rounded-2xl border border-primary/10 bg-light-bg/60 p-3.5"
                >
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary/25 text-primary">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-subtext">
                      {row.label}
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold text-body-text">
                      {row.value}
                    </dd>
                  </div>
                </div>
              );
            })}
          </dl>

          <p className="mt-6 text-base leading-7 text-subtext">{event.summary}</p>

          <div className="mt-7">
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-white transition hover:bg-primary/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Trophy className="h-4 w-4" aria-hidden="true" />
              View Event Poster
            </button>
          </div>
        </div>
      </div>

      {isOpen ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-primary/95 px-4 py-6 backdrop-blur"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsOpen(false);
          }}
        >
          <div ref={dialogRef} className="flex h-full w-full max-w-3xl flex-col">
            <div className="mb-4 flex items-center justify-between gap-4 text-white">
              <h3 id={titleId} className="min-w-0 truncate font-heading text-xl font-semibold">
                {event.title}
              </h3>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close event poster"
                className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="relative flex-1 overflow-hidden rounded-[28px] border border-white/10 bg-white/5">
              {event.poster ? (
                <Image
                  src={event.poster}
                  alt={event.posterAlt ?? `${event.title} poster`}
                  fill
                  sizes="100vw"
                  className="object-contain"
                  priority
                />
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </article>
  );
}
