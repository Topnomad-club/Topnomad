/* ==========================================================================
   CONTENT — authority §36.
   "Do not hard-code every section into one enormous component. Create
   reusable data structures for navigation, tours, services, academy stages,
   route destinations and journal entries. Then render them through focused
   components."

   Copy is approved material carried from the V3 build and the brief. Authority
   §12: "Do not invent business claims or alter approved copy simply to fill a
   layout."

   Standing constraints that govern every string in this file:
     · quote-first — no prices anywhere, every CTA leads to an enquiry
     · no fabricated proof — no counters, no testimonials, no partner names
     · Academy says PREPARE and TRAIN, never CERTIFY
   ========================================================================== */

/* --- Navigation ------------------------------------------------------
   Locked by the client 12 August. These point at pages that do not exist
   yet; the landing page ships first and the routes follow. Contact appears
   and deliberately leads nowhere for now.                                */
export const NAV = [
  { label: "Story", href: "#story" },
  { label: "Tours", href: "#tours" },
  { label: "How it runs", href: "#route" },
  { label: "Academy", href: "#academy" },
  { label: "Services", href: "#services" },
] as const;

export const NAV_CTA = { label: "Plan Your Trip", href: "#enquire" } as const;

/* --- The four trust points, as marginalia (§14) ---------------------- */
export const TRUST = [
  {
    title: "Vetted & local",
    body: "Trusted partners and an on-the-ground team in every location we operate.",
  },
  {
    title: "Flexible & clear",
    body: "Easy date changes, and a cancellation policy written in plain language.",
  },
  {
    title: "Responsive",
    body: "Fast replies before you travel; someone reachable while you are there.",
  },
  {
    title: "Done for you",
    body: "Research, bookings and quality control all sit on our side of the line.",
  },
] as const;

/* --- Tours (§16–18) --------------------------------------------------
   TOUR-03 keeps its asset ID although its visual concept changed from a
   doorway to Lagoon Passage (§39). Do not rename the asset.            */
export const TOURS = [
  {
    id: "TOUR-01",
    seq: "01",
    title: "Canopy & Coast",
    place: "Lagos",
    length: "Half day",
    body: "A morning above the treeline and an afternoon at the water, with the drive between them timed so you are never sitting in the worst of the traffic. The easiest first day for anyone who has just landed.",
    image: "/assets/TOUR-01.png",
    alt: "A rope-and-plank walkway running high through rainforest canopy, one figure walking ahead in morning haze.",
  },
  {
    id: "TOUR-02",
    seq: "02",
    title: "Makers & Markets",
    place: "Lagos",
    length: "Full day",
    body: "Studios, workshops and the cloth markets, with introductions arranged in advance so you are a guest rather than a customer. The day people most often ask us to run again for someone else.",
    image: "/assets/TOUR-02.png",
    alt: "Hands sorting through a deep stack of folded printed fabrics in a shaded market stall.",
  },
  {
    id: "TOUR-03",
    seq: "03",
    title: "Badagry Passage",
    place: "Lagos",
    length: "Full day",
    body: "A long day west along the coast and out onto the water, handled quietly and with a guide who knows how to hold the room. We brief every traveller properly before this one, because it is not a sightseeing trip.",
    image: "/assets/TOUR-03.png",
    alt: "A small wooden passenger boat crossing a calm lagoon, passengers seen from behind.",
  },
  {
    id: "TOUR-04",
    seq: "04",
    title: "The Rock Road",
    place: "Abuja & beyond",
    length: "3 days",
    body: "Out of the capital and into the landscape, with the stays checked in person and the driving broken up so the road is part of it rather than the price of it. Our longest standing route.",
    image: "/assets/TOUR-04.png",
    alt: "An empty tarmac road running toward a vast granite monolith under a wide sky.",
  },
] as const;

/* --- Groups & events --------------------------------------------------
   Approved copy carried from V3. The old "Groups & events" kicker is gone:
   the radical brief §1 bans the repeated tiny label above every component,
   and the heading already says what this is.                             */
export const GROUPS = {
  title: "Bring the whole delegation.",
  body: "Conference leisure days, family reunions, team offsites and milestone trips. Group logistics are where shared itineraries usually come apart — one contact, one plan, and everybody moving together is the whole job.",
  cta: "Plan a group trip",
  image: "/assets/GROUPS-01.png",
  alt: "Three travellers boarding a plain white coach on a tree-lined street, seen from behind, mid-movement.",
  w: 1536,
  h: 1024,
} as const;

/* --- Academy stages (§20) --------------------------------------------
   Stage names set by the client: Prepare → Learn → Practise → Lead.
   PREPARE and TRAIN language only. The brand may never imply it certifies
   anyone — assessment sits with the relevant national body.             */
export const ACADEMY_STAGES = [
  {
    key: "prepare",
    label: "Prepare",
    body: "We look at where you are now and measure it honestly against the standard your guests already expect. No scoring, no certificate — a clear picture of the gap.",
    detail: "Where you are now",
  },
  {
    key: "learn",
    label: "Learn",
    body: "The gaps in order of what guests actually notice first. Your team learns the reasoning behind each standard, not a script to repeat back.",
    detail: "The standard, and why",
  },
  {
    key: "practise",
    label: "Practise",
    body: "Run the work in your own rooms, on your own service, with us watching. The things that go wrong in training are the things that would have gone wrong in front of a guest.",
    detail: "On your own floor",
  },
  {
    key: "lead",
    label: "Lead",
    body: "Your senior people carry it after we leave, so the standard holds when nobody is checking. That is the only version of this that survives.",
    detail: "After we leave",
  },
] as const;

/* --- The route (§21–22) ----------------------------------------------
   Six stations. The nav calls this "How it runs" and both prior builds set
   the six-step journey here; §21's "destination → destination" is the
   spatial treatment applied to it — each step is a station on the line. */
export const ROUTE = [
  {
    seq: "01",
    title: "You tell us",
    body: "Dates, how many of you, the sort of thing you want to see. A conversation, not a form.",
  },
  {
    seq: "02",
    title: "We research it",
    body: "Every partner checked, every route driven, every stay seen before it reaches your itinerary.",
  },
  {
    seq: "03",
    title: "We quote it",
    body: "A real itinerary with real inclusions, priced once we know what it actually involves.",
  },
  {
    seq: "04",
    title: "Visa & papers",
    body: "Documentation guided from application through to approval, so the admin never lands on you.",
  },
  {
    seq: "05",
    title: "You travel",
    body: "With a team on the ground the whole way, and someone reachable the whole time.",
  },
  {
    seq: "06",
    title: "Home again",
    body: "And a standing invitation to do it again, somewhere else on the continent.",
  },
] as const;

/* --- How it runs · the 12-state journey (spec §33-§47) ----------------
   Six approved narrative chapters, each given TWO visual states so the
   journey can be cinematic rather than a six-item list. The chapter message
   and the first supporting line of each pair are the approved ROUTE copy;
   the second line of each pair is written to the photograph that carries it.

   IMAGE-01 → IMAGE-12, in the order §33 maps them. Do not rename.          */
export const JOURNEY = [
  {
    ch: 0, msg: "You tell us.",
    body: "Dates, how many of you, the sort of thing you want to see. A conversation, not a form.",
    image: "/assets/IMAGE-01.png",
    alt: "Two travellers at a table with an open paper map and coffee between them.",
  },
  {
    ch: 0, msg: "You tell us.",
    body: "We write it down while you talk, so nothing gets remembered wrong later.",
    image: "/assets/IMAGE-02.png",
    alt: "A hand writing in a notebook while someone across the table talks with their hands.",
  },
  {
    ch: 1, msg: "We research it.",
    body: "Every partner checked, every route driven, every stay seen before it reaches your itinerary.",
    image: "/assets/IMAGE-03.png",
    alt: "A traveller walking through a tall arched gateway into a sunlit courtyard.",
  },
  {
    ch: 1, msg: "We research it.",
    body: "Somebody stands in the room before it ever reaches your itinerary.",
    image: "/assets/IMAGE-04.png",
    alt: "A woman checking a made bed in a quiet hotel room, bag still on her shoulder.",
  },
  {
    ch: 2, msg: "We quote it.",
    body: "A real itinerary with real inclusions, priced once we know what it actually involves.",
    image: "/assets/IMAGE-05.png",
    alt: "A man working at a laptop with a printed map spread open beside it.",
  },
  {
    ch: 2, msg: "We quote it.",
    body: "The route drawn out, the timings tested, the number honest.",
    image: "/assets/IMAGE-06.png",
    alt: "Hands smoothing a folded map flat on a table next to an open notebook.",
  },
  {
    ch: 3, msg: "Visa & papers.",
    body: "Documentation guided from application through to approval, so the admin never lands on you.",
    image: "/assets/IMAGE-07.png",
    alt: "Hands holding an open passport above a document on a table.",
  },
  {
    ch: 3, msg: "Visa & papers.",
    body: "Forms filled, appointments booked, the chasing done on our side.",
    image: "/assets/IMAGE-08.png",
    alt: "A woman sorting through documents and envelopes at a sunlit table.",
  },
  {
    ch: 4, msg: "You travel.",
    body: "With a team on the ground the whole way, and someone reachable the whole time.",
    image: "/assets/IMAGE-09.png",
    alt: "A traveller walking past an airport baggage carousel, pulling a yellow suitcase.",
  },
  {
    ch: 4, msg: "You travel.",
    body: "And then it is simply yours to be in.",
    image: "/assets/IMAGE-10.png",
    alt: "A woman looking out across water toward a city skyline.",
  },
  {
    ch: 5, msg: "Home again.",
    body: "And a standing invitation to do it again, somewhere else on the continent.",
    image: "/assets/IMAGE-11.png",
    alt: "Two travellers walking with luggage toward a doorway in the late afternoon.",
  },
  {
    ch: 5, msg: "Home again.",
    body: "The feeling stays a good deal longer than the trip does.",
    image: "/assets/IMAGE-12.png",
    alt: "A woman standing at a window, looking out over the city at dusk.",
  },
] as const;

/* --- Services (§23–25) -----------------------------------------------
   The five names are prescriptive, taken from §23 on the client's ruling.

   IMAGE NOTE. The files named JOURNAL-01/02/03 depict §25's three named
   Services subjects exactly — "Hotels: quiet hotel room · Transfers:
   vehicle/traveller/luggage moment · Reservations/Dining: prepared
   restaurant table" — and none of them depict the three Journal articles.
   The filenames are carried over from the older V3 manifest; the content is
   the authority's Services set. They are used here on the client's
   instruction to use the images as they are. The IDs are not renamed, per
   §39's rule about not renaming assets when a concept moves.

   §25: "Do not generate four elaborate scenes merely because there are four
   services. Minimal photography is preferred." Guiding takes TOUR-01 — a
   guided walk — because §25 names no fourth subject and inventing one would
   contradict it.

   DINING WAS REMOVED on the client's instruction, 14 Aug. It had shared the
   prepared-table plate with Reservations, so the two read as one service
   split in half; four services with four distinct subjects is cleaner. The
   original five-name list came from the previous authority §23.            */
export const SERVICES = [
  {
    key: "hotels",
    label: "Hotels",
    body: "Vetted stays that match the trip, seen in person before they reach your itinerary.",
    image: "/assets/JOURNAL-01.png",
    alt: "A quiet hotel bedroom in warm daylight, bed made, shutters half open.",
    w: 1586,
    h: 992,
  },
  {
    key: "transfers",
    label: "Transfers",
    body: "Pickups, drop-offs and point-to-point transport, with a local team holding the timing.",
    image: "/assets/JOURNAL-02.png",
    alt: "A driver holding open the rear door of a dark car at an airport kerb, a suitcase beside it.",
    w: 1586,
    h: 992,
  },
  {
    key: "reservations",
    label: "Reservations",
    body: "Tables and experiences secured in advance, so you do not spend the trip waiting.",
    image: "/assets/JOURNAL-03.png",
    alt: "A prepared table set for two in a warm open-sided restaurant.",
    w: 1535,
    h: 1025,
  },
  {
    key: "guiding",
    label: "Guiding",
    body: "Guides briefed on you before you land — what you came for, and what to leave out.",
    image: "/assets/TOUR-01.png",
    alt: "Two people walking a rope-and-plank canopy walkway through rainforest, seen from behind.",
    w: 1402,
    h: 1122,
  },
] as const;

/* --- Journal (§26) ---------------------------------------------------- */
export const JOURNAL = [
  {
    id: "JOURNAL-01",
    category: "Lagos",
    kind: "Guide",
    title: "A weekend in Lagos, for people who hate wasting a weekend",
    body: "Two days, planned tightly enough to see the city properly and loosely enough that it still feels like a weekend.",
    image: "/assets/JOURNAL-01.png",
    alt: "A Lagos street seen from a moving car in early evening light.",
  },
  {
    id: "JOURNAL-02",
    category: "Diaspora",
    kind: "Essay",
    title: "Coming home: what to expect on your first trip back",
    body: "The parts nobody warns you about, and the ones that make the whole thing worth arranging in the first place.",
    image: "/assets/JOURNAL-02.png",
    alt: "An arrivals hall, someone being met and embraced.",
  },
  {
    id: "JOURNAL-03",
    category: "Organisers",
    kind: "Checklist",
    title: "Planning a delegate leisure day that people actually enjoy",
    body: "What to lock a month out, what to leave open, and the one thing that quietly decides whether the day works.",
    image: "/assets/JOURNAL-03.png",
    alt: "A small group leaving a conference venue in the morning.",
  },
] as const;

/* --- Contact ---------------------------------------------------------
   Confirmed real by the client, not placeholders.                       */
export const CONTACT = {
  email: "topnomadsclub@gmail.com",
  phone: "+234 905 750 7003",
  whatsapp: "https://wa.me/2349057507003",
} as const;

/* --- Social ------------------------------------------------------------
   Confirmed real by the client, 24 Aug. `key` selects the hand-drawn glyph
   in Footer.tsx — see that file for why these are not a stock icon set.   */
export const SOCIALS = [
  {
    key: "instagram",
    label: "Instagram",
    href: "https://www.instagram.com/topnomadsclub/?hl=en",
  },
  {
    key: "facebook",
    label: "Facebook",
    href: "https://www.facebook.com/share/1DVVZpCFpr/?mibextid=wwXIfr",
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/topnomadsclub",
  },
] as const;
