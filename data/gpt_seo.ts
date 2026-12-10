/* Structured data (schema.org JSON-LD) and plain-language facts for search and AI answer engines.
   Every fact here is already published on the site or in the founder's Offers tab (30 Nov 2026). */
import { SITE_CONTACT as CONTACT } from "@/data/gpt_siteContact";
import { campaigns, type Campaign } from "@/components/gpt_campaign_sales/gpt_salesCampaigns";

export const SITE_URL = "https://topnomads.club";

export const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "TravelAgency",
  "@id": `${SITE_URL}/#organization`,
  name: "Top Nomads",
  url: SITE_URL,
  logo: `${SITE_URL}/brand/gpt_mark_square.png`,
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
      url: `${SITE_URL}/campaigns/${trip.slug}`,
      description: `${trip.priceBasis === "per person sharing" ? "Per person sharing" : "Per person, all-in"}. ${trip.dateLabel}.`,
    },
  };
}

export const catalogueJsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Top Nomads group trips",
  itemListElement: [
    ...campaigns.map((trip, index) => ({ "@type": "ListItem", position: index + 1, url: `${SITE_URL}/campaigns/${trip.slug}`, name: trip.title })),
  ],
};
