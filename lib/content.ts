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

/* No `href` — every CTA on the page opens the enquiry sheet directly rather
   than navigating anywhere (client's direction, 25 Aug: every button leads
   to the one form). See components/enquiry/. */
export const NAV_CTA = { label: "Plan Your Trip" } as const;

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
   Confirmed real by the client, not placeholders. WhatsApp removed as a
   contact channel site-wide, client's direction 25 Aug — the phone number
   below is the one number given, not a WhatsApp deep link. */
export const CONTACT = {
  email: "topnomadsclub@gmail.com",
  phone: "+234 905 750 7003",
} as const;

/* ==========================================================================
   /apply — "Request an Invitation." Source: TNC_Consultation_Form_v4.html,
   the client's own content/logic spec, 27 Aug. A qualification funnel, not
   a contact form: three steps (Profile → Itinerary → Investment), then a
   budget-gated routing decision — book a consultation, or a soft decline.

   WHATSAPP/TELEGRAM IS SCOPED TO THIS FORM ONLY, CONFIRMED with the client
   27 Aug — it does not reverse the site-wide removal of WhatsApp as a
   contact channel (25 Aug, see CONTACT above); this is a deliberate
   exception for /apply's own decline-path promise, not a quiet regression
   of that decision.

   THE EMOJI ICONS IN THE SOURCE DOC ARE DROPPED. Nothing else on this site
   uses emoji as iconography — Tours, Services, Academy all carry their own
   distinctions in type and layout alone — and introducing them only here
   would read as a different product bolting an unrelated form onto it. */
export type ApplyStepId = "profile" | "itinerary" | "investment";

export const APPLY_STEPS: { id: ApplyStepId; label: string; title: string; desc: string }[] = [
  {
    id: "profile",
    label: "Profile",
    title: "Tell us who you are",
    desc: "We use this to prepare for your consultation and reach you on the right channel.",
  },
  {
    id: "itinerary",
    label: "Itinerary",
    title: "Your Africa journey",
    desc: "Help us understand the scope and purpose so we can match you with the right team.",
  },
  {
    id: "investment",
    label: "Investment",
    title: "Your travel investment",
    desc: "This helps us match you with the right service tier. Figures are per person, excluding international flights.",
  },
];

export const APPLY_TRAVELLER_TYPES = [
  {
    value: "Program/Event Organizer",
    label: "Program / Event Organiser",
    hint: "Retreats, cultural events, group experiences",
  },
  {
    value: "Business Tourist",
    label: "Business Traveller",
    hint: "Corporate, MICE, incentive travel",
  },
  {
    value: "Leisure Tourist",
    label: "Leisure Traveller",
    hint: "Safari, culture, diaspora homecoming",
  },
] as const;

export const APPLY_GROUP_SIZES = [
  { value: "1", label: "Solo traveller" },
  { value: "2-4", label: "2–4 travellers" },
  { value: "5-9", label: "5–9 travellers" },
  { value: "10-20", label: "10–20 (corporate / retreat)" },
  { value: "20+", label: "20+ (MICE / large incentive)" },
] as const;

export const APPLY_PURPOSES = [
  { value: "Conference/event", label: "Conference / Event" },
  { value: "Business meetings", label: "Business Meetings" },
  { value: "Cultural leisure", label: "Cultural & Leisure" },
  { value: "Incentive trip", label: "Incentive / Reward" },
] as const;

export const APPLY_CONCERNS = [
  { value: "Unreliable ground transport", label: "Unreliable ground transport, or being left by a driver" },
  { value: "Accommodation bait-and-switch", label: "Accommodation bait-and-switch — a downgraded hotel" },
  { value: "Safety and security", label: "Safety & security" },
  { value: "Visa bureaucracy", label: "Visa / border bureaucracy" },
  { value: "No local emergency contact", label: "No local emergency contact or backup plan" },
  { value: "Poor infrastructure", label: "Poor infrastructure — electricity, roads" },
] as const;
export const APPLY_CONCERNS_MAX = 3;

export const APPLY_BUDGETS = [
  { value: "< $2k", label: "Under $2,000", hint: "Exploratory — access to free resources" },
  { value: "$2k-$5k", label: "$2,000 – $5,000", hint: "Standard concierge service" },
  { value: "$5k-$10k", label: "$5,000 – $10,000", hint: "VIP logistics & full audit" },
  { value: "> $10k", label: "Above $10,000", hint: "White-glove, end-to-end management" },
] as const;
/* The routing gate — read by app/api/tnc-intake/route.ts, not just this
   page, so the client and server can never disagree about who qualifies. */
export const APPLY_MIN_QUALIFYING_BUDGET = "< $2k";

export const APPLY_CONCIERGE_LEVELS = [
  { value: "Essential", label: "Essential — non-negotiable" },
  { value: "Highly valued", label: "Highly valued" },
  { value: "Nice to have", label: "Nice to have" },
] as const;

export const APPLY_PREMIUM_SERVICES = [
  { value: "Seamless transfers & vetted chauffeurs", label: "Seamless airport transfers & vetted chauffeurs" },
  { value: "Vetted luxury accommodations", label: "Vetted accommodations with real-time quality checks" },
  { value: "On-ground expert hosts", label: "On-ground expert hosts & private guides" },
  { value: "Crisis management", label: "Crisis management & immediate backup" },
  { value: "End-to-end group planning", label: "End-to-end planning for corporate groups" },
] as const;

export const APPLY_COUNTRIES = [
  "Multi-country trip",
  "Algeria", "Angola", "Benin", "Botswana", "Burkina Faso", "Burundi",
  "Cabo Verde", "Cameroon", "Central African Republic", "Chad", "Comoros",
  "Congo", "Côte d'Ivoire", "Djibouti", "Egypt", "Equatorial Guinea",
  "Eritrea", "Eswatini", "Ethiopia", "Gabon", "Gambia", "Ghana", "Guinea",
  "Guinea-Bissau", "Kenya", "Lesotho", "Liberia", "Libya", "Madagascar",
  "Malawi", "Mali", "Mauritania", "Mauritius", "Morocco", "Mozambique",
  "Namibia", "Niger", "Nigeria", "Rwanda", "Sao Tome and Principe",
  "Senegal", "Seychelles", "Sierra Leone", "Somalia", "South Africa",
  "South Sudan", "Sudan", "Tanzania", "Togo", "Tunisia", "Uganda",
  "Zambia", "Zimbabwe",
] as const;
export const APPLY_DESTINATIONS_MAX = 3;

export const APPLY_TRUST = [
  "Every route audited. Every partner vetted before we recommend them.",
  "A dedicated response team for the duration of your trip.",
  "Compliance-first logistics for corporate, MICE, and high-net-worth travellers.",
  "Invite-only membership. Not every application proceeds to consultation.",
] as const;

/* Confirmed live by the client, 27 Aug — not a placeholder. */
export const APPLY_BOOKING_URL = "https://calendly.com/topnomadsclub";

/* --- dial codes, for the WhatsApp / Telegram field ------------------------
   Not scoped to Africa — a Top Nomads Club applicant is anywhere in the
   world, so this is a real international list, ISO-2 first so the flag can
   be COMPUTED (regional-indicator Unicode) rather than hand-typed per row.
   Ordered by dial code with the client's own market first. */
export const DIAL_CODES = [
  { iso: "NG", name: "Nigeria", code: "234" },
  { iso: "GH", name: "Ghana", code: "233" },
  { iso: "KE", name: "Kenya", code: "254" },
  { iso: "ZA", name: "South Africa", code: "27" },
  { iso: "EG", name: "Egypt", code: "20" },
  { iso: "MA", name: "Morocco", code: "212" },
  { iso: "TZ", name: "Tanzania", code: "255" },
  { iso: "UG", name: "Uganda", code: "256" },
  { iso: "SN", name: "Senegal", code: "221" },
  { iso: "CI", name: "Côte d'Ivoire", code: "225" },
  { iso: "ET", name: "Ethiopia", code: "251" },
  { iso: "RW", name: "Rwanda", code: "250" },
  { iso: "US", name: "United States", code: "1" },
  { iso: "CA", name: "Canada", code: "1" },
  { iso: "GB", name: "United Kingdom", code: "44" },
  { iso: "IE", name: "Ireland", code: "353" },
  { iso: "FR", name: "France", code: "33" },
  { iso: "DE", name: "Germany", code: "49" },
  { iso: "ES", name: "Spain", code: "34" },
  { iso: "PT", name: "Portugal", code: "351" },
  { iso: "IT", name: "Italy", code: "39" },
  { iso: "NL", name: "Netherlands", code: "31" },
  { iso: "BE", name: "Belgium", code: "32" },
  { iso: "CH", name: "Switzerland", code: "41" },
  { iso: "SE", name: "Sweden", code: "46" },
  { iso: "NO", name: "Norway", code: "47" },
  { iso: "DK", name: "Denmark", code: "45" },
  { iso: "AE", name: "United Arab Emirates", code: "971" },
  { iso: "SA", name: "Saudi Arabia", code: "966" },
  { iso: "QA", name: "Qatar", code: "974" },
  { iso: "IN", name: "India", code: "91" },
  { iso: "PK", name: "Pakistan", code: "92" },
  { iso: "CN", name: "China", code: "86" },
  { iso: "JP", name: "Japan", code: "81" },
  { iso: "KR", name: "South Korea", code: "82" },
  { iso: "SG", name: "Singapore", code: "65" },
  { iso: "MY", name: "Malaysia", code: "60" },
  { iso: "AU", name: "Australia", code: "61" },
  { iso: "NZ", name: "New Zealand", code: "64" },
  { iso: "BR", name: "Brazil", code: "55" },
  { iso: "MX", name: "Mexico", code: "52" },
] as const;
/* Nigeria first — the client's own market, and the entry most applicants
   will actually want. */
export const DEFAULT_DIAL_ISO = "NG";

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
  {
    key: "youtube",
    label: "YouTube",
    href: "https://www.youtube.com/channel/UCmrIweg7jXTPG8lwX44tr-A",
  },
] as const;

/* --- Enquiry ------------------------------------------------------------
   ONE FORM, ON ITS OWN PAGE. Every CTA on the page used to be its own dead
   end — a mailto, a WhatsApp deep link, or a smooth-scroll to a section that
   only ever showed one form shape. First built as a modal (25 Aug); the
   client's next note was direct — a form this substantial has no business
   popping up over the page it interrupts, and every button opening what
   reads as "the same form" undersold that the fields genuinely do differ.
   Now `/enquire` is a real page (see app/enquire/, components/enquiry/
   EnquiryPage.tsx), carrying the site's normal nav and footer, and each
   button routes there with its own topic (and sometimes a starting value,
   like which tour) in the URL — so the destination is pre-set AND
   bookmarkable, not a blank form the visitor has to configure themselves.

   The topic dropdown is still how the fields change — the visitor can
   switch it on the page itself if the button they clicked wasn't quite
   right. ENQUIRY_INTRO gives each topic its own heading and framing so the
   page reads as built for what was clicked, not as one generic form with a
   selector at the top. Every option below is drawn from copy already
   approved elsewhere on the page (TOURS, GROUPS, SERVICES), not invented
   for the form. */
export type EnquiryTopic = "trip" | "group" | "academy" | "service" | "general";

/* "A trip" is deliberately absent — trip planning routes to /apply now, and
   EnquiryPage already folds any stale ?topic=trip URL into "general". */
export const ENQUIRY_TOPICS: { value: EnquiryTopic; label: string }[] = [
  { value: "group", label: "A group or event" },
  { value: "academy", label: "Academy readiness training" },
  { value: "service", label: "A solo service" },
  { value: "general", label: "Something else" },
];

export type EnquiryField =
  | { key: string; label: string; type: "text"; placeholder?: string }
  | { key: string; label: string; type: "select"; options: readonly string[] }
  | { key: string; label: string; type: "daterange" };

const TRIP_OPTIONS = [...TOURS.map((t) => t.title), "Not sure yet"] as const;
const SERVICE_OPTIONS = SERVICES.map((s) => s.label) as readonly string[];
/* A real calendar range, not a free-text guess at a date — client's
   request, 26 Aug. Still keeps a "flexible" way out (see
   DateRangeField.tsx) for the visitor who genuinely has not picked days
   yet, which free text used to carry on its own via the placeholder. */
const DATES_FIELD = {
  key: "dates",
  label: "Dates",
  type: "daterange",
} as const;

export const ENQUIRY_FIELDS: Record<EnquiryTopic, readonly EnquiryField[]> = {
  trip: [
    { key: "tour", label: "Which trip", type: "select", options: TRIP_OPTIONS },
    DATES_FIELD,
    {
      key: "travellers",
      label: "Travellers",
      type: "select",
      options: ["1", "2", "3-4", "5+"],
    },
  ],
  group: [
    {
      key: "occasion",
      label: "Occasion",
      type: "select",
      options: [
        "Conference leisure day",
        "Family reunion",
        "Team offsite",
        "Milestone trip",
        "Other",
      ],
    },
    {
      key: "size",
      label: "Group size",
      type: "select",
      options: ["2-5", "6-10", "11-20", "20+"],
    },
    DATES_FIELD,
  ],
  academy: [
    { key: "business", label: "Business name", type: "text" },
    { key: "role", label: "Your role", type: "text" },
  ],
  service: [
    { key: "service", label: "Which service", type: "select", options: SERVICE_OPTIONS },
    DATES_FIELD,
  ],
  general: [],
};

/* The per-topic framing that makes /enquire read as five destinations
   sharing one mechanism, not one form with a dropdown bolted on top. */
export const ENQUIRY_INTRO: Record<EnquiryTopic, { title: string; body: string }> = {
  trip: {
    title: "Tell us about the trip.",
    body: "Which route, roughly when, how many of you — we go and find out what it actually involves, and come back with something real.",
  },
  group: {
    title: "Tell us about the group.",
    body: "Conference leisure days, family reunions, team offsites, milestone trips — one contact, one plan, everybody moving together.",
  },
  academy: {
    title: "Tell us where you're starting from.",
    body: "We look at where you are now and measure it honestly against the standard your guests already expect. We train and prepare; industry assessment sits with the relevant national body, not with us.",
  },
  service: {
    title: "Tell us what you need.",
    body: "Hotels, transfers, reservations, guiding — vetted, seen in person, and secured before it reaches your itinerary.",
  },
  general: {
    title: "Tell us what you're planning.",
    body: "Every trip is quoted, not picked off a shelf. Tell us roughly what you have in mind and we will come back with something real.",
  },
};
