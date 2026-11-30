"use client";

import { Money } from "@/components/gpt_currency/gpt_Currency";
import { CHINA_DISCLAIMERS, chinaPackages, chinaWhatsappUrl } from "@/lib/china_packages";
import styles from "./ChinaPackages.module.css";

export function ChinaPackages() {
  return (
    <section className={styles.section} id="china" aria-labelledby="china-heading">
      <p className={styles.kicker}>China · Visas, trade &amp; study</p>
      <h2 id="china-heading">China, handled. <span>Trade, study or a first visit.</span></h2>
      <ul className={styles.list}>
        {chinaPackages.map((pkg) => (
          <li key={pkg.id}>
            <div>
              <h3>{pkg.title}</h3>
              <p>{pkg.line}</p>
            </div>
            <p className={styles.price}><strong><Money amount={pkg.price} /></strong>{pkg.unit && <span>{pkg.unit}</span>}</p>
            <a className={styles.action} href={chinaWhatsappUrl(pkg)} target="_blank" rel="noopener noreferrer">
              Ask about this<span className={styles.srOnly}> on WhatsApp (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
      {CHINA_DISCLAIMERS.map((line) => <p className={styles.note} key={line}>{line}</p>)}
    </section>
  );
}
