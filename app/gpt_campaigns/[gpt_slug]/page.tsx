import { formatNaira } from "@/lib/gpt_campaigns";
import { JsonLd } from "@/components/seo/JsonLd";
import { catalogueJsonLd, faqJsonLd, tripJsonLd } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CampaignSalesPage } from "@/components/gpt_campaign/gpt_CampaignSalesPage";
import { campaigns } from "@/lib/gpt_campaigns";
import TripsIndex from "@/components/gpt_trips/gpt_TripsIndex";
import { parseTripFilters } from "@/components/gpt_trips/gpt_tripCatalogue";
import { CurrencyProvider } from "@/components/gpt_currency/gpt_Currency";
import { baseBudget, formatPrice, pricingForCurrency, supportedCurrency } from "@/lib/gpt_currency";
import { getCurrencyPricing, getMarketRates } from "@/lib/gpt_currencyServer";

type Props = { params: Promise<{ gpt_slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

const publicCampaign = (slug: string) => {
  if (slug === "singapore-thailand-december-2026") redirect("/campaigns/thailand-malaysia-singapore");
  return campaigns.find((item) => item.slug === slug);
};

// The adapter also serves the query-dependent collection. Do not opt this segment
// into static fallback generation: an unknown index slug would then fail at runtime.

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).gpt_slug;
  if (slug === "gpt_index") return {
    title: "2027 group trips and China visa packages | Top Nomads",
    description: "Group trips to Thailand, Malaysia, Singapore, Cambodia, Vietnam and Mexico at ₦6,500,000 all-in, China visa and Canton Fair packages, or a trip planned anywhere you want to go.",
    alternates: { canonical: "/campaigns" },
    openGraph: { title: "2027 group trips and China visa packages | Top Nomads", url: "/campaigns", images: [{ url: campaigns[0].hero.src, width: campaigns[0].hero.width, height: campaigns[0].hero.height }] },
  };
  const campaign = publicCampaign(slug);
  if (!campaign) notFound();
  // Under 65 characters for search results (COO audit W-22).
  const title = `${campaign.title} · ${campaign.dateLabel.split(" · ")[0]} | Top Nomads`;
  // Authored NGN price, not the visitor's detected currency, so search and AI engines see the real figure.
  const description = `${campaign.dateLabel}, ${campaign.days} days. ${campaign.introduction} ${formatNaira(campaign.price)} per person, all-in.`;
  return {
    title,
    description,
    alternates: { canonical: `/campaigns/${campaign.slug}` },
    openGraph: {
      title,
      description,
      url: `/campaigns/${campaign.slug}`,
      siteName: "Top Nomads",
      type: "website",
      locale: "en_NG",
      images: [{ url: campaign.hero.src, width: campaign.hero.width, height: campaign.hero.height, alt: campaign.hero.alt }],
    },
    twitter: { card: "summary_large_image", title, description, images: [campaign.hero.src] },
  };
}

export default async function CampaignPage({ params, searchParams }: Props) {
  const slug = (await params).gpt_slug;
  const pricing = await getCurrencyPricing();
  if (slug === "gpt_index") {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(await searchParams)) {
      if (Array.isArray(value)) value.forEach((item) => query.append(key, item));
      else if (value !== undefined) query.set(key, value);
    }
    const filters = parseTripFilters(query);
    // Native GET budget fields are local; enhanced URLs and old links are NGN.
    const budgetCurrency = supportedCurrency(query.get("budgetCurrency"));
    if (budgetCurrency) {
      const budgetPricing = pricingForCurrency(budgetCurrency, await getMarketRates());
      if (budgetPricing.currency === budgetCurrency) {
        filters.min = baseBudget(filters.min, budgetPricing);
        filters.max = baseBudget(filters.max, budgetPricing);
      } else { filters.min = ""; filters.max = ""; }
    }
    return <CurrencyProvider pricing={pricing}><JsonLd data={catalogueJsonLd} /><JsonLd data={faqJsonLd} /><TripsIndex initialFilters={filters} /></CurrencyProvider>;
  }
  const campaign = publicCampaign(slug);
  if (!campaign) notFound();
  return <CurrencyProvider pricing={pricing}><JsonLd data={tripJsonLd(campaign)} /><CampaignSalesPage campaign={campaign} /></CurrencyProvider>;
}
