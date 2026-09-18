import { Hero } from "@/components/hero/Hero";
import { Offer } from "@/components/offer/Offer";
import { Benefits } from "@/components/benefits/Benefits";
import { Partners } from "@/components/partners/Partners";
import { Story } from "@/components/story/Story";
import { EditorialStatement } from "@/components/editorial-statement/EditorialStatement";
import { TourAtlas } from "@/components/tour-atlas/TourAtlas";
import { Groups } from "@/components/archive-object/Groups";
import { Academy } from "@/components/academy/Academy";
import { Route } from "@/components/route/Route";
import { Services } from "@/components/services-catalogue/Services";
import { Journal } from "@/components/journal/Journal";
import { Faq } from "@/components/faq/Faq";
import { Closing } from "@/components/closing/Closing";
import { Footer } from "@/components/footer/Footer";
import { HeroTakeover } from "@/components/hero/HeroTakeover";
import { Nav } from "@/components/navigation/Nav";
import { NewsletterPopup } from "@/components/newsletter/NewsletterPopup";

/* ==========================================================================
   PAGE ORDER — REWRITTEN 16 Sept for the client brief, 16 Sept: "merge of /
   and /start." The client ran two front doors — this heavily art-directed
   homepage and a lean, one-CTA conversion page built at /start the day
   before — and asked for ONE, keeping /start's directness while carrying
   forward the layout work already done here. /start is retired outright
   (app/start/, components/start/ deleted); its good sections move into this
   composition rather than being thrown away. Everything below this comment
   describes the RESULT of that merge, not the prior page-order history —
   see git history for the founder's-revision-list account that used to live
   here if that context is ever needed again.

   THE ORDER:
     1  HERO                video and the brand mark only, no text at all —
                             see components/hero/Hero.tsx and HeroText.tsx
                             for the settled client decision and why
                             HeroText is unmounted rather than deleted
     2  OFFER + PRIMARY CTA the headline/subheadline/"Plan my trip" carried
                             over from /start's hero (START.hero,
                             lib/content.ts) — the fold's first stop now
                             that Hero itself carries no words
     3  BENEFITS            the three cards from /start (components/benefits/
                             Benefits.tsx, moved verbatim from that route's
                             StartBenefits.tsx)
     4  SOCIAL PROOF        Partners — moved forward from its old position
                             sharing Services' gold, late in the page, to
                             here: proof belongs early in a page brief that
                             asks for something that "converts, engages and
                             shows metrics", backing up Offer/Benefits before
                             the visitor reads anything else
     5  PULL QUOTE + DANCE  EditorialStatement — the page's first dark beat
     6  STORY
     7  ROUTE                merged under Story per the founder's revision
                             list (kept from the pre-merge build; unaffected
                             by this restructure)
     8  TOURS                TourAtlas
     9  GROUPS
    10  ACADEMY
    11  SERVICES
    12  BLOG (JOURNAL)
    13  FAQ                  the site's one FAQ (components/faq/Faq.tsx, the
                             full six-entry set) — see that file's own header
                             for why the /start route's four-entry StartFaq
                             was deleted rather than kept mounted alongside it
    14  CLOSING + CALENDLY  Closing, now also carrying the Calendly embed
                             /start's own final section held (components/
                             closing/Calendly.tsx, moved from StartCalendly.tsx)
    15  FOOTER

   COLOUR RHYTHM, REWRITTEN 16 Sept for this merge — citing client brief, 16
   Sept, merge of / and /start. The previous version of this comment (still
   in git history) described a page that opened straight into the pull
   quote's savanna-900 field; that is no longer the second thing on the page,
   so the whole account is rewritten here rather than patched around:

     Offer · Benefits · Partners   CREAM, one continuous field — the same
                                   surface HeroTakeover's `.sheet` already
                                   rises to (see Hero.module.css §11), so
                                   nothing here invents a new ground, it just
                                   occupies the one the takeover was always
                                   going to arrive on. Partners used to share
                                   Services' gold (§2A.7: share an existing
                                   ground); Services is now many sections
                                   away, so sharing its gold here would mean
                                   opening a disconnected accent with nothing
                                   else in it — the opposite of what §2A.7
                                   asks for. Cream, the field it now actually
                                   sits inside, is the correct share.
     Pull quote + dance           SAVANNA-900 — the page's FIRST dark beat,
                                   now the fifth section rather than the
                                   second. Note the section still opens on
                                   cream and its own local field rises to
                                   savanna-900 over it (EditorialStatement.
                                   module.css) — that mechanic is unchanged
                                   by the sections now sitting in front of it
     Story · Route · Tours        cream throughout — Route's own ground
                                   (Route.module.css) is cream, so it extends
                                   the same cream field Story and Tours ride
                                   rather than interrupting it; the
                                   photographs carry Tours
     Groups                       SAGE environment
     Academy                      TERRACOTTA-700 environment
     Services                     GOLD — bright, after the terracotta
                                   environment, and now GOLD'S ONLY SECTION:
                                   Partners no longer shares it (see above),
                                   so this accent belongs to Services alone
     Blog (Journal) · FAQ         cream, type-led — both share the ground
                                   Story/Route/Tours already established
                                   rather than opening a new one (§2A.7)
     Closing                      SAVANNA-900 — the page's SECOND and
                                   closing dark beat, bookending the one at
                                   the pull quote; the ground arrives over
                                   FAQ's cream rather than over gold, which
                                   is a gentler handoff than gold-to-dark
                                   would be. Now also carries the Calendly
                                   embed (components/closing/Calendly.tsx),
                                   already built for this exact ground —
                                   see that file's own header

   The page still goes dark exactly twice — pull quote and Closing — and
   cream still keeps the upper hand by area, now extended at the front of
   the page by Offer, Benefits and Partners rather than only at Story
   through Blog/FAQ.

   THE FOOTER IS A THIRD DARK BEAT, DELIBERATELY NOT PART OF THE ABOVE. It
   is chrome that closes the document, not a section in this list, so it does
   not reuse savanna-900 — see Footer.tsx and Footer.module.css for the
   reasoning and the ink ground. Added 24 Aug on the client's request for
   social links and a footer worth the rest of the page. */

export default function Home() {
  return (
    <>
      {/* THE NAV IS MOUNTED HERE, not inside Hero, and it is deliberately the
          first thing in the tree — a sibling of the takeover rather than a
          descendant of it. Founder's revision list item 2, 15 Sept: "the menu
          bar should be clickable as you scroll throughout the website, not
          just in the hero section."

          It lived inside Hero until now, which is what made that impossible.
          `.hero` is `position: sticky`, and a sticky box always establishes a
          stacking context, so the bar's `z-index: 40` was scoped to the hero
          rather than to the page — the cream `.sheet` (z-index 5) simply
          painted over it as it rose, and the menu stopped being clickable
          from the takeover onward. Out here the bar shares a stacking context
          with the sheet and genuinely wins. /apply and /enquire mount their
          own Nav inside their own `.navWrap`; they are unaffected. */}
      <Nav />

      {/* THE SHEET STAYS CREAM, and now there is nothing to reconcile: OFFER
          is the first thing inside it and OFFER's own ground IS cream (see
          Offer.module.css) — no dark local field needs to rise over it the
          way EditorialStatement's does further down. */}
      <HeroTakeover hero={<Hero />}>
        <Offer />
        <Benefits />
        <Partners />
        <EditorialStatement />
        <Story />
        <Route />
        <TourAtlas />
        <Groups />
        <Academy />
      </HeroTakeover>
      <Services />
      <Journal />
      <Faq />
      <Closing />
      <Footer />

      {/* Strategy review item 17 / founder's revision list item 4.iii
          (16 Sept) — mounted here, on the landing page ONLY. /apply and
          /enquire render their own trees (ApplyPage.tsx, EnquiryPage.tsx)
          and never import this component, which is what keeps the pop-up
          off the two pages that are already a form — see
          components/newsletter/NewsletterPopup.tsx for the trigger and
          persistence logic. */}
      <NewsletterPopup />
    </>
  );
}
