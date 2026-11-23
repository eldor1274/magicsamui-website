// The villa walkthroughs page, /walkthroughs (owner, 23 Nov 2026): the videos the owner listed for it, one section
// per suite, in his order. The page is reached from the homepage hero's see-through button and the sitemap only -
// never from the header or footer menus (data/site.ts nav).
//
// The four videos the room pages already show are the same objects as in data/roomWalkthroughs.ts (one copy of
// their facts). The two others - the Sunrise trailer and the Honeymoon 360 film - were read from YouTube's public
// pages on 23 Nov 2026 the same way: the title, the length, the publish time, 16:9, public and embeddable. Never
// add a video from memory, and keep src/lib/booking/villaWalkthroughs.test.ts in step (it holds a second copy of
// these facts on purpose). Single videos only - never a channel or a playlist. Garden Suite and the 3 Bedroom Island
// View villa were added the same day at the owner's yes (the room pages' own videos). The Tuxedo Seaview Unit has no
// video: the owner listed none for it.
//
// Relative .ts imports and erasable TypeScript only, so node --test can load this file (as data/roomWalkthroughs.ts).

import { roomWalkthroughs, type RoomWalkthrough } from "./roomWalkthroughs.ts";
import { walkthroughDurationLabel } from "../lib/roomWalkthrough.ts";

export interface VillaWalkthroughVideo {
  /** The video's facts: a room page's entry from data/roomWalkthroughs.ts, or one verified the same way. */
  video: RoomWalkthrough;
  /** What the video is, above the player and in its play button: "Trailer", "More detailed tour". */
  label: string;
  /** A plain line under the player on this page (a room page's note does not carry over). */
  note?: string;
}

export interface VillaWalkthroughSection {
  /** The section's anchor on the page (/walkthroughs#sunrise-suite). */
  id: string;
  /** The suite's name as the section heading. */
  heading: string;
  /** The room pages the section links to (data/rooms.ts slugs); the first one's summary is the section's line. */
  roomSlugs: string[];
  videos: VillaWalkthroughVideo[];
}

/** Sunrise Suite, the short one: "Sunrise View jet plunge pool suite Trailer" (50 s, no chapter list). */
const sunriseTrailer: RoomWalkthrough = {
  youtubeId: "Ew95XqH-AUw",
  kind: "video",
  title: "Sunrise View jet plunge pool suite Trailer",
  durationSeconds: 50,
  publishedAt: "2024-04-10T07:08:11-07:00",
  orientation: "landscape",
  posterSrc: "/images/sunrise-suite/card-face.jpg",
};

/**
 * Honeymoon Suite, the owner's "film 360": "Honeymoon suite 360 Koh samui infinity pool" (3 min, no chapter list).
 * A flat 16:9 video (YouTube lists it as rectangular, not as a 360-degree one you can turn). The owner chose the
 * label "Short 360 film" (23 Nov 2026); it promises nothing to drag around.
 */
const honeymoon360: RoomWalkthrough = {
  youtubeId: "u4vcUKJkJJU",
  kind: "video",
  title: "Honeymoon suite 360 Koh samui infinity pool",
  durationSeconds: 182,
  publishedAt: "2024-01-04T02:03:24-08:00",
  orientation: "landscape",
  posterSrc: "/images/honeymoon-suite/hm-infinity-pool-sunset.jpg",
};

export const villaWalkthroughs: VillaWalkthroughSection[] = [
  {
    id: "sunrise-suite",
    heading: "Sunrise Suite",
    roomSlugs: ["sunrise-suite"],
    videos: [
      { video: sunriseTrailer, label: "Trailer" },
      { video: roomWalkthroughs["sunrise-suite"], label: "More detailed tour" },
    ],
  },
  {
    id: "honeymoon-suite",
    heading: "Honeymoon Suite",
    roomSlugs: ["honeymoon-suite"],
    videos: [
      { video: honeymoon360, label: "Short 360 film" },
      { video: roomWalkthroughs["honeymoon-suite"], label: "More detailed tour" },
    ],
  },
  {
    id: "garden-suite",
    heading: "Garden Suite",
    roomSlugs: ["garden-suite"],
    videos: [{ video: roomWalkthroughs["garden-suite"], label: "Walkthrough" }],
  },
  {
    id: "magic-seaview",
    heading: "Magic Seaview Suite, 1 & 2 Bedroom",
    roomSlugs: ["seaview-suite", "seaview-2br"],
    videos: [
      {
        video: roomWalkthroughs["seaview-suite"],
        label: "Walkthrough",
        // The video's own chapters from 3:00 are the 2nd floor (its disclaimer, walkaround, work area, bedroom and
        // bathroom): the part only the 2 Bedroom booking has (data/rooms.ts: 1 bedroom and 1 bathroom, or 2 and 2).
        note: "One video for both: from 3:00 it shows the 2nd floor (work area, bedroom and bathroom), which only the 2 Bedroom booking includes.",
      },
    ],
  },
  {
    id: "island-view-3br",
    heading: "Island View Villa, 3 Bedroom",
    roomSlugs: ["island-view-3br"],
    videos: [{ video: roomWalkthroughs["island-view-3br"], label: "Short film" }],
  },
  {
    id: "tuxedo",
    heading: "Tuxedo Villa",
    roomSlugs: ["tuxedo"],
    videos: [{ video: roomWalkthroughs.tuxedo, label: "Short film" }],
  },
];

/** The play button's words: "Watch the trailer (50 sec)", "Watch the more detailed tour (3 min)". */
export function villaVideoPlayLabel(item: Pick<VillaWalkthroughVideo, "label" | "video">): string {
  return `Watch the ${item.label.toLowerCase()} (${walkthroughDurationLabel(item.video.durationSeconds)})`;
}

/** The player frame's title (its accessible name): "Sunrise Suite: trailer". */
export function villaVideoFrameTitle(section: Pick<VillaWalkthroughSection, "heading">, item: Pick<VillaWalkthroughVideo, "label">): string {
  return `${section.heading}: ${item.label.toLowerCase()}`;
}
