"use client";

import { createContext, useContext, type ReactNode } from "react";
import { formatPrice, USD_PRICING, type CurrencyPricing } from "@/lib/gpt_currency";
import styles from "./gpt_Currency.module.css";

const PricingContext = createContext<CurrencyPricing>(USD_PRICING);
export function CurrencyProvider({ pricing, children }: { pricing: CurrencyPricing; children: ReactNode }) {
  return <PricingContext.Provider value={pricing}>{children}</PricingContext.Provider>;
}
export const useCurrencyPricing = () => useContext(PricingContext);
export function Money({ amount, base = "NGN" }: { amount: number; base?: "NGN" | "USD" }) {
  const pricing = useCurrencyPricing();
  return <span className={styles.amount} data-gpt-currency={pricing.currency}>{formatPrice(amount, pricing, base)}</span>;
}
export function CurrencyNote() {
  const pricing = useCurrencyPricing();
  if (!pricing.updatedAt) return pricing.currency === "NGN" ? null : <small className={styles.note}>Conversion is temporarily unavailable. Ask our team for a price in {pricing.currency}.</small>;
  return <small className={styles.note}>Prices shown in {pricing.currency}. {pricing.currency !== "NGN" && <>Estimated conversion. </>}Rates dated <time dateTime={pricing.updatedAt}>{pricing.updatedAt.slice(0, 10)}</time> (UTC). <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener noreferrer">Rates by Exchange Rate API</a>. Our team confirms your payment quote.</small>;
}
