import { CurrencyProvider } from "@/components/gpt_currency/gpt_Currency";
import { baseBudget, pricingForCurrency, supportedCurrency } from "@/data/gpt_currency";
import { getCurrencyPricing, getMarketRates } from "@/data/gpt_currencyServer";
import { JsonLd } from "@/components/gpt_seo/gpt_JsonLd";
import { catalogueJsonLd, tripJsonLd } from "@/data/gpt_seo";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import CampaignGallery from "@/components/gpt_CampaignGallery";
import { CAMPAIGNS, CHINA_CAMPAIGN } from "@/data/gpt_campaigns";
import { APPLY_COUNTRIES } from "@/data/gpt_enquiryOptions";
import { CampaignSalesPage } from "@/components/gpt_campaign_sales/gpt_CampaignSalesPage";
import ChinaCampaignPage from "@/components/gpt_campaign_sales/gpt_ChinaCampaignPage";
import { getCampaign } from "@/components/gpt_campaign_sales/gpt_salesCampaigns";
import PlanFlow from "@/components/gpt_plan/gpt_PlanFlow";
import type { PublicContext } from "@/components/gpt_plan/gpt_planConfig";
import TripsIndex from "@/components/gpt_trips/gpt_TripsIndex";
import { parseTripFilters, TRIP_GALLERIES } from "@/components/gpt_trips/gpt_tripCatalogue";

type CampaignRouteProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params, searchParams }: CampaignRouteProps): Promise<Metadata> {
  const { slug } = await params;
  if (slug === "china" && (await searchParams).gpt_view === "trip") {
    return { title: "China travel services | Top Nomads", description: "Explore China travel support for business, leisure and education.", alternates: { canonical: "/campaigns/china" } };
  }
  if (slug === "gpt_trips" && (await searchParams).gpt_view === "index") {
    return { title: "Trips worth making | Top Nomads", description: "Browse current Top Nomads trips to Africa, Southeast Asia and Mexico. Considered journeys, with the details handled.", alternates: { canonical: "/campaigns" } };
  }
  if (slug === "gpt_plan" && (await searchParams).gpt_view === "plan") {
    return { title: "Plan My Trip | Top Nomads", description: "Tell us what you have in mind. Top Nomads helps with the research, coordination and details around your journey.", alternates: { canonical: "/plan" }, robots: { index: false, follow: true } };
  }
  const trip = (await searchParams).gpt_view === "trip" ? getCampaign(slug) : undefined;
  const campaign = [...TRIP_GALLERIES, ...CAMPAIGNS].find((entry) => entry.slug === slug);
  return {
    title: trip ? `${trip.title} | Top Nomads` : `${campaign?.title ?? "Campaign"} Gallery | Top Nomads`,
    description: trip?.introduction ?? campaign?.summary,
    alternates: { canonical: trip ? `/campaigns/${slug}` : `/campaigns/${slug}/gallery` },
  };
}

export default async function CampaignGalleryPage({ params, searchParams }: CampaignRouteProps) {
  const { slug } = await params;
  if (slug === "gpt_trips" && (await searchParams).gpt_view === "index") {
    const query = await searchParams;
    const params = new URLSearchParams();
    for (const key of ["q", "country", "region", "min", "max", "sort", "budgetCurrency"]) {
      const value = query[key];
      for (const entry of Array.isArray(value) ? value : value ? [value] : []) params.append(key, entry);
    }
    const pricing = await getCurrencyPricing();
    const filters = parseTripFilters(params);
    const localCurrency = supportedCurrency(params.get("budgetCurrency"));
    if (localCurrency) {
      const localPricing = pricingForCurrency(localCurrency, await getMarketRates());
      filters.min = baseBudget(filters.min, localPricing); filters.max = baseBudget(filters.max, localPricing);
    }
    return <CurrencyProvider pricing={pricing}><JsonLd data={catalogueJsonLd} /><TripsIndex initialFilters={filters} /></CurrencyProvider>;
  }
  if (slug === "gpt_plan" && (await searchParams).gpt_view === "plan") {
    const query = await searchParams;
    if (query.gpt_legacy === "enquire") {
      const interest = [query.tour, query.service, query.topic].find((value): value is string => typeof value === "string");
      redirect(interest ? `/plan?interest=${encodeURIComponent(interest.slice(0, 160))}` : "/plan");
    }
    const context: PublicContext = {};
    for (const key of ["type", "campaign", "tour", "service", "region", "destination", "interest"] as const) {
      const value = query[key];
      if (typeof value === "string" && value.length <= 200) context[key] = value;
    }
    const destinations = query.dest;
    context.dest = [...new Set((Array.isArray(destinations) ? destinations : destinations ? [destinations] : []).filter(country => (APPLY_COUNTRIES as readonly string[]).includes(country)))].join("|");
    const pricing = await getCurrencyPricing();
    return <CurrencyProvider pricing={pricing}><PlanFlow key={JSON.stringify(context)} context={context} deliveryAvailable={Boolean(process.env.RESEND_API_KEY)} /></CurrencyProvider>;
  }
  if ((await searchParams).gpt_view === "trip") {
    if (slug === "china") return <ChinaCampaignPage image={CHINA_CAMPAIGN.coverImage} />;
    const trip = getCampaign(slug);
    if (!trip) notFound();
    if (trip.archived) redirect("/campaigns/thailand-malaysia-singapore");
    return <CurrencyProvider pricing={await getCurrencyPricing()}><JsonLd data={tripJsonLd(trip)} /><CampaignSalesPage campaign={trip} /></CurrencyProvider>;
  }
  if (slug === "singapore-thailand-december-2026") redirect("/campaigns/thailand-malaysia-singapore/gallery");
  const campaign = [...TRIP_GALLERIES, ...CAMPAIGNS].find((entry) => entry.slug === slug);
  if (!campaign) notFound();
  return <CampaignGallery campaign={campaign} />;
}
