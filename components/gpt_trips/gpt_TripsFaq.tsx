import { Money } from "@/components/gpt_currency/gpt_Currency";
import { TRIP_FAQS } from "@/lib/gpt_seo";
import styles from "./gpt_TripsFaq.module.css";

/* Visible answers to the questions travellers ask search and AI tools. Mirrors faqJsonLd in lib/seo.ts.
   The naira price in an answer is shown in the visitor's own currency, like every other price on the site;
   the structured data keeps the authored NGN figure for search engines. */
const NAIRA_PRICE = "₦6,500,000";

export function TripsFaq() {
  return (
    <section className={styles.section} id="questions" aria-labelledby="trips-faq-heading">
      <h2 id="trips-faq-heading">Questions travellers ask</h2>
      <div className={styles.list}>
        {TRIP_FAQS.map(({ q, a }) => {
          const parts = a.split(/(₦6,500,000|\$2,000)/);
          return (
            <details key={q}>
              <summary>{q}</summary>
              <p>{parts.map((part, index) => part === NAIRA_PRICE ? <Money key={index} amount={6_500_000} /> : part === "$2,000" ? <Money key={index} amount={2_000} base="USD" /> : part)}</p>
            </details>
          );
        })}
      </div>
    </section>
  );
}
