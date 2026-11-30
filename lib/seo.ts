/* Structured data (schema.org JSON-LD) and plain-language facts for search and AI answer engines.
   Every fact here is already published on the site or in the founder's Offers tab (30 Nov 2026). */
import { CONTACT } from "@/lib/content";
import { campaigns, type Campaign } from "@/lib/gpt_campaigns";
import { chinaPackages } from "@/lib/china_packages";

export const SITE_URL = "https://topnomads.club";

export const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "TravelAgency",
  "@id": `${SITE_URL}/#organization`,
  name: "Top Nomads",
  url: SITE_URL,
  logo: `${SITE_URL}/brand/mark-square.png`,
  slogan: "African roots · Global routes",
  description: "A tourism concierge. One team plans your trip, handles the visa, books flights, stays, tours and transfers, and stays reachable while you travel.",
  email: CONTACT.email,
  telephone: CONTACT.phone,
  identifier: { "@type": "PropertyValue", propertyID: "CAC RC number", value: "8835619" },
  // Locality inferred from the Garki Mall address; confirm with the founder.
  address: { "@type": "PostalAddress", streetAddress: "47 Danaturu Crescent, Garki Mall", addressLocality: "Abuja", addressCountry: "NG" },
  areaServed: "Worldwide",
  knowsAbout: ["Visa applications", "Group trips", "Canton Fair travel", "China visas", "Travel concierge services"],
};

export function tripJsonLd(trip: Campaign) {
  return {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: trip.title,
    description: `${trip.introduction} ${trip.handledDescription}`,
    url: `${SITE_URL}/campaigns/${trip.slug}`,
    image: `${SITE_URL}${trip.hero.src}`,
    touristType: "Group travellers",
    itinerary: {
      "@type": "ItemList",
      itemListElement: trip.journey.filter((card) => card.kind === "destination").map((card, index) => ({
        "@type": "ListItem", position: index + 1, item: { "@type": "Place", name: card.title, description: `${card.days} ${card.days === 1 ? "day" : "days"}` },
      })),
    },
    provider: { "@id": `${SITE_URL}/#organization` },
    offers: {
      "@type": "Offer",
      price: trip.price,
      priceCurrency: "NGN",
      ...(trip.balanceDate ? { priceValidUntil: trip.balanceDate } : {}),
      url: `${SITE_URL}/campaigns/${trip.slug}`,
      description: `Per person, all-in. ${trip.dateLabel}.`,
    },
  };
}

export const catalogueJsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Top Nomads trips and China packages",
  itemListElement: [
    ...campaigns.map((trip, index) => ({ "@type": "ListItem", position: index + 1, url: `${SITE_URL}/campaigns/${trip.slug}`, name: trip.title })),
    ...chinaPackages.map((pkg, index) => ({
      "@type": "ListItem", position: campaigns.length + index + 1,
      item: { "@type": "Service", name: `China: ${pkg.title}`, description: pkg.line, provider: { "@id": `${SITE_URL}/#organization` },
        offers: { "@type": "Offer", price: pkg.price, priceCurrency: "NGN", ...(pkg.unit ? { description: pkg.unit } : {}) } },
    })),
  ],
};

/* Questions people ask search engines and AI assistants, answered with verified facts only. */
export const TRIP_FAQS: { q: string; a: string }[] = [
  { q: "What does a tourism concierge do?", a: "One team plans your whole trip: it handles the visa, books flights, stays, tours and transfers, and stays reachable while you travel. Top Nomads vets every partner and route before recommending them." },
  { q: "Can I book with Top Nomads if I live outside Nigeria?", a: "Yes. Top Nomads plans and books trips from anywhere in the world, and prices show in your local currency." },
  { q: "What is included in the 2027 group trips?", a: "Each group trip is ₦6,500,000 per person, all-in: round-trip flights from Lagos or Abuja, visa processing, accommodation and tours. For Cancún & Cabo San Lucas, the visa part is Mexico visa application support." },
  { q: "When is payment due for the February to April 2027 trips?", a: "Full payment is due by 31 December 2026." },
  { q: "What happens if my visa is refused?", a: "For the group trips, everything is refunded except the visa fee and the processing fee." },
  { q: "When should I apply for a China visa for the April Canton Fair?", a: "China's visa application centre asks applicants to apply about one month before entering China, and no earlier than three months before. The consular officer decides validity and entries, and the consulate sets the fee, which may change. Top Nomads works out your exact window from your travel date." },
  { q: "Can Top Nomads plan a trip that is not listed?", a: "Yes. Use the one-page Plan your trip form, choose up to three countries and your budget per person (from $2,000), and your concierge continues on WhatsApp with a quote." },
];

export const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: TRIP_FAQS.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
};
