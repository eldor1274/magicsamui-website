import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import BookNowButton from "@/components/BookNowButton";
import RoomWalkthrough from "@/components/RoomWalkthrough";
import { getRoomBySlug, type Room } from "@/data/rooms";
import { site } from "@/data/site";
import { villaVideoFrameTitle, villaVideoPlayLabel, villaWalkthroughs } from "@/data/villaWalkthroughs";
import { walkthroughDurationLabel } from "@/lib/roomWalkthrough";
import { isBookableSlug } from "@/lib/booking/catalogue";

// The villa walkthroughs page (owner, 23 Nov 2026): his videos, one section per suite (data/villaWalkthroughs.ts).
// Linked from the homepage hero's see-through button and listed in the sitemap; deliberately not in the header or
// footer menus. Each player is the room pages' lite embed: a photo of the suite and a button until play is pressed.

const TITLE = "Villa Walkthrough Videos | Magic Suites & Villas";
const DESCRIPTION =
  "Video walkthroughs of our Koh Samui suites and villas: Sunrise, Honeymoon, Garden, Magic Seaview 1 and 2 Bedroom, the 3 Bedroom Island View and the Tuxedo villa. Watch before you book.";

export const metadata: Metadata = {
  alternates: { canonical: "/walkthroughs" },
  title: TITLE,
  description: DESCRIPTION,
  // A page's openGraph replaces the layout's whole object, so the site-wide fields are repeated here.
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_US",
    url: "/walkthroughs",
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/images/home/Magic-Suites-50-2.jpg", width: 1200, height: 630, alt: "Magic Suites private pool villa at sunset" }],
  },
};

/** One plain line of facts from the room data: "1 bedroom · 2 guests · Jet plunge pool · 120 m²". */
function roomFacts(room: Room): string {
  return [
    `${room.bedrooms} bedroom${room.bedrooms > 1 ? "s" : ""}`,
    `${room.guests} guests`,
    room.poolType,
    `${room.area.sqm} m²`,
  ]
    .filter(Boolean)
    .join(" · ");
}

const sections = villaWalkthroughs.map((section) => ({
  ...section,
  rooms: section.roomSlugs.map((slug) => getRoomBySlug(slug)!),
}));

export default function WalkthroughsPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-16">
      <p className="text-sm uppercase tracking-[0.3em] text-pool">Video walkthroughs</p>
      <h1 className="mt-3 font-serif text-4xl text-ink">Walk Through Our Villas</h1>
      <p className="mt-4 max-w-2xl text-ink-soft">
        Take a look around our suites before you book. Press play on any video below, then open the suite&apos;s own
        page for its photos and details, or check your dates.
      </p>

      <nav aria-label="Suites on this page" className="mt-8 flex flex-wrap gap-3">
        {sections.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            className="rounded-full border border-stone-100 bg-white px-4 py-2 text-sm text-ink-soft transition-colors hover:border-pool hover:text-pool"
          >
            {section.heading}
          </a>
        ))}
      </nav>

      {sections.map((section) => {
        const bookable = section.rooms.every((room) => isBookableSlug(room.slug));
        return (
          <section
            key={section.id}
            id={section.id}
            aria-labelledby={`${section.id}-title`}
            className="mt-14 scroll-mt-24 border-t border-stone-100 pt-12 lg:grid lg:grid-cols-3 lg:gap-10"
          >
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 id={`${section.id}-title`} className="font-serif text-3xl text-ink">
                {section.heading}
              </h2>
              {section.rooms.map((room) => (
                <p key={room.slug} className="mt-2 text-sm font-medium text-ink">
                  {roomFacts(room)}
                </p>
              ))}
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">{section.rooms[0].summary}</p>
              <div className="mt-4 flex flex-col gap-1.5">
                {section.rooms.map((room) => (
                  <Link
                    key={room.slug}
                    href={`/rooms/${room.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm text-pool hover:underline"
                  >
                    View the {room.shortName} <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                ))}
              </div>
              <div className="mt-6">
                {bookable ? (
                  <BookNowButton />
                ) : (
                  <a
                    href={site.whatsapp}
                    className="inline-flex items-center justify-center rounded-full border border-pool px-6 py-3 text-sm font-medium text-pool transition-colors hover:bg-pool hover:text-white"
                  >
                    Ask on WhatsApp
                  </a>
                )}
              </div>
            </div>

            <div className="mt-8 space-y-10 lg:col-span-2 lg:mt-0">
              {section.videos.map((item) => (
                <div key={item.video.youtubeId}>
                  <h3 className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-pool">
                    {item.label}
                    <span className="font-normal normal-case tracking-normal text-ink-soft">
                      {" "}
                      · {walkthroughDurationLabel(item.video.durationSeconds)}
                    </span>
                  </h3>
                  <RoomWalkthrough
                    slug={section.rooms[0].slug}
                    youtubeId={item.video.youtubeId}
                    orientation={item.video.orientation}
                    posterSrc={item.video.posterSrc}
                    playLabel={villaVideoPlayLabel(item)}
                    frameTitle={villaVideoFrameTitle(section, item)}
                    note={item.note}
                    playContext={section.heading}
                  />
                </div>
              ))}
            </div>
          </section>
        );
      })}

      <div className="mt-16 border-t border-stone-100 pt-10 text-center">
        <Link href="/rooms" className="inline-flex items-center gap-2 text-sm text-pool hover:underline">
          See all our suites &amp; villas <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
