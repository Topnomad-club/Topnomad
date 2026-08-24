import { Hero } from "@/components/hero/Hero";
import { Story } from "@/components/story/Story";
import { EditorialStatement } from "@/components/editorial-statement/EditorialStatement";
import { TourAtlas } from "@/components/tour-atlas/TourAtlas";
import { Groups } from "@/components/archive-object/Groups";
import { Academy } from "@/components/academy/Academy";
import { Route } from "@/components/route/Route";
import { Services } from "@/components/services-catalogue/Services";
import { Closing } from "@/components/closing/Closing";
import { Footer } from "@/components/footer/Footer";
import { HeroTakeover } from "@/components/hero/HeroTakeover";

/* Page order, after the §49 rebuild:
 *   1 HERO · 2 STORY · 3 PULL QUOTE + DANCE · 4 TOURS
 *   5 GROUPS · 6 ACADEMY · 7 ROUTE · 8 SERVICES · 9 CLOSING
 *
 * JOURNAL IS DELIBERATELY ABSENT. Its three articles all pointed at
 * `#journal` on a landing-page-only scope, so the section promised content
 * that does not exist; and it has no photography of its own — JOURNAL-01/02/03
 * depict the Services subjects and are wired there. The component and its copy
 * are kept in the tree as the starting point for the Journal route when it is
 * built. Client decision, 14 Aug.
 *
 * Colour rhythm, on the client's ruling that cream keeps the upper hand:
 *
 *   Story · Tours                cream, with the photographs carrying Tours
 *   Pull quote + dance           SAVANNA-900 — the page's pivot, and its
 *                                one cinematic pause
 *   Groups                       SAGE environment
 *   Academy                      TERRACOTTA-700 environment
 *   Route                        SAVANNA travelling into SAVANNA-900
 *   Services                     GOLD — bright, after the dark journey
 *   Closing                      SAVANNA-900 — the ground ARRIVES over the
 *                                gold rather than abutting it, which is what
 *                                keeps two strong fields from simply colliding
 *                                now that Journal no longer separates them
 *
 * Each accent still takes exactly one section. The page goes dark twice — at
 * its pivot and at its end — which reads as a rhyme rather than two worlds.
 *
 * THE FOOTER IS A THIRD DARK BEAT, DELIBERATELY NOT PART OF THAT RHYME. It
 * is chrome that closes the document, not a tenth section, so it does not
 * reuse savanna-900 — see Footer.tsx and Footer.module.css for the reasoning
 * and the ink ground. Added 24 Aug on the client's request for social links
 * and a footer worth the rest of the page. */

export default function Home() {
  return (
    <>
      <HeroTakeover hero={<Hero />}>
        <Story />
        <EditorialStatement />
        <TourAtlas />
        <Groups />
        <Academy />
      </HeroTakeover>
      <Route />
      <Services />
      <Closing />
      <Footer />
    </>
  );
}
