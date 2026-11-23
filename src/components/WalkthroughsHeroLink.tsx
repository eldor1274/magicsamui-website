"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import { track } from "@/lib/track";

// The homepage hero's way to the villa walkthroughs page (owner, 23 Nov 2026): see-through, so it does not disturb
// the hero video. No fill and no backdrop blur - only a thin border, the words and a small play icon, with a soft
// shadow under the light words and icon so they read over the moving picture; hover and keyboard focus add a very
// faint white tint. On phones the hero is a still photo under a light gradient with dark words, so the link is
// dark there too (the same look as "View Suites & Villas" next to it), and a little smaller, so the hero text keeps
// clear of the review badge on short phones; below 360px it says "Watch the walkthroughs", so the floating WhatsApp
// button does not cover its end. From lg up the homepage places it beside the hero text (app/page.tsx). It is a
// sibling of the hero's full-size link to /rooms, never inside it, and sits above it (z-10).
export default function WalkthroughsHeroLink({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/walkthroughs"
      onClick={() => track("walkthroughs_click", { from_page: "/" })}
      className={`relative z-10 inline-flex items-center gap-2 rounded-full border border-ink/30 px-4 py-2 text-[13px] font-medium text-ink transition-colors hover:bg-black/5 focus-visible:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:border-white/60 sm:px-5 sm:py-2.5 sm:text-sm sm:text-white sm:[text-shadow:0_1px_4px_rgb(0_0_0/0.8)] sm:hover:bg-white/10 sm:focus-visible:bg-white/10 sm:focus-visible:outline-white ${className}`}
    >
      <Play size={14} fill="currentColor" aria-hidden="true" className="sm:drop-shadow-[0_1px_3px_rgb(0_0_0/0.8)]" />
      {/* One flex item for the words, so the link's gap does not land between them. */}
      <span>
        Watch the <span className="max-[359px]:hidden">villa </span>walkthroughs
      </span>
    </Link>
  );
}
