// The villa walkthroughs page, /walkthroughs (owner, 23 Nov 2026). The two videos only this page shows were read
// from YouTube's public pages on 23 Nov 2026 - a second copy of those facts is kept here on purpose, as in
// roomWalkthrough.test.ts - and the other four are the room pages' own entries. Every section links real room
// pages, every poster is a photo of that suite on disk, and the page uses the room pages' lite player (nothing
// from YouTube before the tap; roomWalkthrough.test.ts checks that no other source file names a YouTube host).
// The page is in no menu but in the sitemap, and the homepage hero links it with a see-through button that sits
// beside the hero text from lg up, outside the hero's full-size link, while the hero video stays exactly as it was.

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { getRoomBySlug } from "../../data/rooms.ts";
import { roomWalkthroughs } from "../../data/roomWalkthroughs.ts";
import { nav } from "../../data/site.ts";
import { villaVideoFrameTitle, villaVideoPlayLabel, villaWalkthroughs } from "../../data/villaWalkthroughs.ts";
import { isYouTubeId } from "../roomWalkthrough.ts";

const repoFile = (path: string) => readFileSync(new URL(`../../../${path}`, import.meta.url), "utf8");
/** A source file with its whitespace collapsed, so a pin does not depend on line breaks or indentation. */
const flat = (path: string) => repoFile(path).replace(/\s+/g, " ");

/** What YouTube's public pages said on 23 Nov 2026 about the two videos the room pages do not show. */
const VERIFIED_HERE = {
  "Ew95XqH-AUw": { title: "Sunrise View jet plunge pool suite Trailer", seconds: 50, publishedAt: "2024-04-10T07:08:11-07:00", utc: "2024-04-10T14:08:11.000Z" },
  "u4vcUKJkJJU": { title: "Honeymoon suite 360 Koh samui infinity pool", seconds: 182, publishedAt: "2024-01-04T02:03:24-08:00", utc: "2024-01-04T10:03:24.000Z" },
} as const;

test("walkthroughs page, the videos: the owner's six plus Garden Suite and the 3 Bedroom Island View (added at his yes), by suite - Sunrise (trailer + more detailed tour), Honeymoon (short 360 film + more detailed tour), Garden Suite, Magic Seaview 1 and 2 Bedroom (one video), Island View 3 Bedroom, Tuxedo - with verified facts and a poster of that suite", () => {
  assert.deepEqual(
    villaWalkthroughs.map((s) => [s.id, s.heading, s.roomSlugs, s.videos.map((v) => [v.video.youtubeId, v.label])]),
    [
      ["sunrise-suite", "Sunrise Suite", ["sunrise-suite"], [["Ew95XqH-AUw", "Trailer"], ["7gcmxReyjqQ", "More detailed tour"]]],
      ["honeymoon-suite", "Honeymoon Suite", ["honeymoon-suite"], [["u4vcUKJkJJU", "Short 360 film"], ["Ma3iIt7-J1M", "More detailed tour"]]],
      ["garden-suite", "Garden Suite", ["garden-suite"], [["kDUfQD9iVrk", "Walkthrough"]]],
      ["magic-seaview", "Magic Seaview Suite, 1 & 2 Bedroom", ["seaview-suite", "seaview-2br"], [["8ewc0MfuakA", "Walkthrough"]]],
      ["island-view-3br", "Island View Villa, 3 Bedroom", ["island-view-3br"], [["xL2DOyiwsi4", "Short film"]]],
      ["tuxedo", "Tuxedo Villa", ["tuxedo"], [["Uzr1_yQuSJE", "Short film"]]],
    ],
  );
  const items = villaWalkthroughs.flatMap((s) => s.videos.map((item) => ({ section: s, item })));
  const ids = items.map(({ item }) => item.video.youtubeId);
  assert.equal(new Set(ids).size, ids.length, "no video twice");
  assert.equal(new Set(villaWalkthroughs.map((s) => s.id)).size, villaWalkthroughs.length, "one anchor per section");
  const roomVideos = new Map(Object.values(roomWalkthroughs).map((v) => [v.youtubeId, v]));
  for (const { section, item } of items) {
    const { video } = item;
    assert.ok(isYouTubeId(video.youtubeId), video.youtubeId);
    assert.equal(video.orientation, "landscape", `${video.youtubeId}: 16:9, as YouTube gives all eight`);
    const fact = VERIFIED_HERE[video.youtubeId as keyof typeof VERIFIED_HERE];
    if (fact) {
      // Only on this page: the facts as verified, and no room page shows it.
      assert.equal(roomVideos.has(video.youtubeId), false, video.youtubeId);
      assert.equal(video.kind, "video", `${video.youtubeId}: no chapter list, so never called a walkthrough by the room-page words`);
      assert.equal(video.title, fact.title);
      assert.equal(video.durationSeconds, fact.seconds);
      assert.equal(video.publishedAt, fact.publishedAt);
      assert.equal(new Date(video.publishedAt).toISOString(), fact.utc);
    } else {
      // A room page's video: the very same entry (one copy of its facts), and it belongs to this section's first room.
      assert.equal(video, roomVideos.get(video.youtubeId), video.youtubeId);
      assert.equal(roomWalkthroughs[section.roomSlugs[0]], video, `${section.id}: the room page of ${section.roomSlugs[0]} shows it too`);
    }
    // The poster is a photo of one of this section's suites, and the file is there.
    const photos = section.roomSlugs.flatMap((slug) => {
      const room = getRoomBySlug(slug)!;
      return [room.heroImage, ...room.gallery].map((p) => p.src);
    });
    assert.ok(photos.includes(video.posterSrc), `${video.youtubeId}: ${video.posterSrc} is a photo of ${section.heading}`);
    assert.ok(existsSync(new URL(`../../../public${video.posterSrc}`, import.meta.url)), `public${video.posterSrc}`);
    for (const text of [item.label, item.note ?? "", section.heading]) assert.doesNotMatch(text, /[<>]/);
  }
  // Two videos of one suite never share a poster, so they can be told apart before play.
  for (const section of villaWalkthroughs) {
    const posters = section.videos.map((v) => v.video.posterSrc);
    assert.equal(new Set(posters).size, posters.length, section.id);
  }
  // Every linked room is a real room page; the Seaview video's note says what only the 2 Bedroom booking has.
  for (const slug of villaWalkthroughs.flatMap((s) => s.roomSlugs)) assert.ok(getRoomBySlug(slug), slug);
  assert.deepEqual(
    villaWalkthroughs.flatMap((s) => s.videos.filter((v) => v.note).map((v) => [v.video.youtubeId, v.note])),
    [["8ewc0MfuakA", "One video for both: from 3:00 it shows the 2nd floor (work area, bedroom and bathroom), which only the 2 Bedroom booking includes."]],
  );
  assert.deepEqual(["seaview-suite", "seaview-2br"].map((slug) => [getRoomBySlug(slug)!.bedrooms, getRoomBySlug(slug)!.bathrooms]), [[1, 1], [2, 2]]);
  // No video was made up for the suites the owner listed none for.
  const linked = villaWalkthroughs.flatMap((s) => s.roomSlugs);
  for (const none of ["tuxedo-seaview-unit"]) assert.equal(linked.includes(none), false, none);
});

test("walkthroughs page, the words: each play button names the video and its length, each frame title the suite and the video, and with the suite a screen reader also hears every play button has a name of its own", () => {
  assert.deepEqual(
    villaWalkthroughs.flatMap((s) => s.videos.map((item) => [villaVideoPlayLabel(item), villaVideoFrameTitle(s, item)])),
    [
      ["Watch the trailer (50 sec)", "Sunrise Suite: trailer"],
      ["Watch the more detailed tour (3 min)", "Sunrise Suite: more detailed tour"],
      ["Watch the short 360 film (3 min)", "Honeymoon Suite: short 360 film"],
      ["Watch the more detailed tour (3 min)", "Honeymoon Suite: more detailed tour"],
      ["Watch the walkthrough (2 min)", "Garden Suite: walkthrough"],
      ["Watch the walkthrough (5 min)", "Magic Seaview Suite, 1 & 2 Bedroom: walkthrough"],
      ["Watch the short film (25 sec)", "Island View Villa, 3 Bedroom: short film"],
      ["Watch the short film (38 sec)", "Tuxedo Villa: short film"],
    ],
  );
  // The page passes the suite as the player's playContext (screen readers only): the visible words above, then it.
  assert.ok(flat("src/app/walkthroughs/page.tsx").includes("playContext={section.heading}"));
  const names = villaWalkthroughs.flatMap((s) => s.videos.map((item) => `${villaVideoPlayLabel(item)}, ${s.heading}`));
  assert.equal(new Set(names).size, names.length, names.join(" | "));
  const component = flat("src/components/RoomWalkthrough.tsx");
  assert.ok(component.includes('{playLabel} {playContext && <span className="sr-only">, {playContext}</span>} </span>'));
});

test("walkthroughs page, the page: its own canonical and Open Graph, the room pages' lite player for every video, links to each suite's page and the site's Book Now", () => {
  const page = flat("src/app/walkthroughs/page.tsx");
  assert.ok(page.includes('alternates: { canonical: "/walkthroughs" }'));
  assert.ok(page.includes('const TITLE = "Villa Walkthrough Videos | Magic Suites & Villas";'));
  assert.ok(page.includes('url: "/walkthroughs",'));
  assert.ok(page.includes("siteName: site.name,"), "a page's openGraph replaces the layout's: the site name is repeated");
  // One player component, fed from the data and the helpers above; nothing on the page loads a video by itself.
  assert.equal(page.split("<RoomWalkthrough ").length - 1, 1);
  for (const prop of ["playLabel={villaVideoPlayLabel(item)}", "frameTitle={villaVideoFrameTitle(section, item)}", "posterSrc={item.video.posterSrc}", "note={item.note}"]) {
    assert.ok(page.includes(prop), prop);
  }
  // (Lower case only: next/link's <Link> is a plain link, not a <link> element.)
  assert.doesNotMatch(page, /<(iframe|script|video|link)\b|next\/script|dangerouslySetInnerHTML/);
  assert.ok(page.includes("href={`/rooms/${room.slug}`}"));
  assert.ok(page.includes("<BookNowButton />"));
  // No price claims on this page either (rate parity, 2026-11-16).
  assert.doesNotMatch(repoFile("src/app/walkthroughs/page.tsx"), /best[\s-]+(?:direct[\s-]+)?(?:rate|price|deal)s?|cheap(?:er|est)|lowest|price[\s-]+match/i);
});

test("walkthroughs page, how it is found: in no menu (header, footer or the nav list), in the sitemap, open to crawlers", () => {
  assert.equal(nav.some((item) => item.href.startsWith("/walkthroughs")), false);
  for (const path of ["src/components/Header.tsx", "src/components/Footer.tsx", "src/data/site.ts"]) {
    assert.doesNotMatch(repoFile(path), /walkthroughs/, path);
  }
  assert.ok(flat("src/app/sitemap.ts").includes('"/rooms", "/walkthroughs",'));
  assert.doesNotMatch(repoFile("src/app/robots.ts"), /walkthroughs/);
});

test("homepage hero: a see-through link to /walkthroughs beside the hero text from lg up (under the buttons below that), outside the hero's link to /rooms, and the hero video exactly as before", () => {
  const home = flat("src/app/page.tsx");
  // The hero itself: the photo, the video, its overlay and the full-size link to /rooms are unchanged.
  for (const part of [
    '<section className="relative flex h-[90vh] min-h-[560px] w-full items-end">',
    'src="/images/home/Magic-Suites-50-2.jpg" alt="Magic Suites private pool villa at sunset" fill preload fetchPriority="high" quality={60} sizes="100vw" className="object-cover" />',
    '<DesktopVideo src="/videos/hero-tuxedo.mp4" className="absolute inset-0 h-full w-full object-cover" />',
    '<div className="absolute inset-0 bg-gradient-to-t from-white/85 via-white/45 to-white/10 sm:from-black/70 sm:via-black/20 sm:to-black/10" />',
    '<Link href="/rooms" aria-label="View our suites and villas" className="absolute inset-0" />',
  ]) {
    assert.equal(home.split(part).length - 1, 1, part);
  }
  // The text column keeps the H1's width (36rem) from lg up, and the link follows it in the same flex row, centred.
  const content = '<div className={`relative mx-auto w-full max-w-6xl px-5 pb-16 text-ink sm:text-stone-50 lg:flex lg:items-center${ownEngine ? " md:pb-48" : ""}`}> <div className="lg:w-[36rem] lg:flex-none">';
  assert.equal(home.split(content).length - 1, 1);
  // Below sm (the phone photo) the line under the buttons is a little closer and smaller: on short phones the hero text
  // stays clear of the review badge.
  const link = '<WalkthroughsHeroLink className="mt-3 sm:mt-5 lg:ml-16 lg:mt-0 lg:shrink-0" />';
  assert.equal(home.split("<WalkthroughsHeroLink ").length - 1, 1);
  const order = [
    '<Link href="/rooms" aria-label="View our suites and villas" className="absolute inset-0" />',
    content,
    "Magic Private Pool Villas </h1>",
    "View Suites &amp; Villas <ArrowRight size={16} /> </Link> </div> </div>",
    link,
    '<section className={ownEngine ? "relative z-10 mx-auto -mt-9 max-w-3xl px-5 md:-mt-40" : "mx-auto -mt-9 max-w-3xl px-5"}>',
  ].map((part) => {
    assert.equal(home.split(part).length - 1, 1, part);
    return home.indexOf(part);
  });
  assert.deepEqual(order, [...order].sort((a, b) => a - b), "hero link, text column, then the walkthroughs link, then the search bar");
  // The hero's link to /rooms closes itself: the walkthroughs link is never inside another link.
  assert.ok(home.indexOf(`${link} </div> </section>`) > 0, "the walkthroughs link closes the hero's content, outside every other link");

  const component = flat("src/components/WalkthroughsHeroLink.tsx");
  assert.ok(component.startsWith('"use client";'));
  assert.ok(component.includes('href="/walkthroughs"'));
  assert.ok(component.includes('onClick={() => track("walkthroughs_click", { from_page: "/" })}'));
  // "Watch the villa walkthroughs"; below 360px "Watch the walkthroughs", so the WhatsApp button does not cover its end.
  // (One span holds all the words: the link is a flex row with a gap, which must not land between them.)
  assert.ok(component.includes('<span> Watch the <span className="max-[359px]:hidden">villa </span>walkthroughs </span> </Link>'));
  assert.ok(component.includes('<Play size={14} fill="currentColor" aria-hidden="true"'));
  const classes = component.match(/className=\{`([^`]*)\$\{className\}`\}/)?.[1].trim().split(" ") ?? [];
  assert.ok(classes.length > 10);
  // See-through: no fill and no blur, a thin light border, a soft shadow under the light words; a faint tint on hover
  // and keyboard focus only; a visible focus outline; above the hero's link to /rooms.
  assert.ok(classes.filter((c) => /(^|:)bg-/.test(c)).every((c) => /^(sm:)?(hover|focus-visible):bg-(black\/5|white\/10)$/.test(c)), classes.join(" "));
  const allClasses = [...component.matchAll(/className=(?:"([^"]*)"|\{`([^`]*)`\})/g)].map((m) => m[1] ?? m[2]).join(" ");
  assert.doesNotMatch(allClasses, /backdrop|blur|(^|\s)(sm:)?shadow-|bg-pool/, "no blur, no box shadow, no fill");
  for (const c of ["relative", "z-10", "border", "border-ink/30", "px-4", "py-2", "text-[13px]", "sm:border-white/60", "sm:px-5", "sm:py-2.5", "sm:text-sm", "sm:text-white", "sm:[text-shadow:0_1px_4px_rgb(0_0_0/0.8)]", "sm:hover:bg-white/10", "focus-visible:outline-2", "sm:focus-visible:outline-white"]) {
    assert.ok(classes.includes(c), c);
  }
  // The play icon's shadow matches the words' (the still photo is lighter than the video at short desktop heights).
  assert.ok(component.includes('className="sm:drop-shadow-[0_1px_3px_rgb(0_0_0/0.8)]"'));
});
