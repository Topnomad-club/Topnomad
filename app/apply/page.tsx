import type { Metadata } from "next";
import { ApplyPage } from "@/components/apply/ApplyPage";
import { CurrencyProvider } from "@/components/gpt_currency/gpt_Currency";
import { getCurrencyPricing } from "@/lib/gpt_currencyServer";

export const metadata: Metadata = {
  title: "Plan your trip | Top Nomads",
  description:
    "Tell us where you want to go, anywhere in the world. One page, about two minutes, then your Top Nomads concierge continues on WhatsApp with a quote.",
  alternates: { canonical: "/apply" },
  robots: { index: false, follow: true },
};

export default async function Page() {
  return <CurrencyProvider pricing={await getCurrencyPricing()}><ApplyPage /></CurrencyProvider>;
}
