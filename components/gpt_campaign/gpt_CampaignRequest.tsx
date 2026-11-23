import type { Campaign } from "@/lib/gpt_campaigns";
import { Money } from "@/components/gpt_currency/gpt_Currency";
import { campaignRequestEndpoint, campaignRequestOptions } from "./gpt_campaignRequests";
import { CampaignIcon } from "./gpt_CampaignIcons";
import styles from "./gpt_CampaignRequest.module.css";

/** Native GET form: selected request text reaches WhatsApp even without hydration. */
export function CampaignRequest({ campaign }: { campaign: Campaign }) {
  const options = campaignRequestOptions(campaign);
  if (options.length < 2) return null;

  return (
    <section className={styles.section} id="gpt-campaign-your-way" aria-labelledby="gpt-campaign-request-heading" data-campaign-customize>
      <div className={styles.introduction}>
        <h2 id="gpt-campaign-request-heading" data-campaign-display>Just one destination?</h2>
        <p data-campaign-copy>You do not have to take the whole journey. Choose the place you have in mind and we will talk through a trip around you.</p>
        <p className={styles.priceNote} id="gpt-campaign-request-pricing">The advertised package price covers the full journey. A destination-only trip needs a separate quote.</p>
        {campaign.dateNote && <p className={styles.priceNote}>{campaign.dateNote}</p>}
      </div>
      <form className={styles.form} action={campaignRequestEndpoint(campaign)} method="get" target="_blank" rel="noopener noreferrer" aria-describedby="gpt-campaign-request-pricing gpt-campaign-request-note">
        <fieldset className={styles.choices}>
          <legend>What would you like to discuss?</legend>
          <div className={styles.options}>
            {options.map((option) => (
              <label className={styles.option} key={option.id}>
                <input type="radio" name="text" value={option.message} defaultChecked={option.kind === "full"} data-request-kind={option.kind} required />
                <span className={styles.optionText}>
                  <strong>{option.title}</strong>
                  <span>{option.detail}</span>
                </span>
                <span className={styles.optionPrice}>
                  {option.kind === "full" ? <><strong><Money amount={campaign.price} /></strong><span>per person</span></> : <span>Separate quote</span>}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className={styles.requestSummary}>
          <p className={styles.fullSummary}>We will confirm availability and the booking details for the full package.</p>
          <p className={styles.destinationSummary}>We will confirm a separate price and suitable dates for your chosen destination.</p>
          <button type="submit" className={styles.submit}>
            <CampaignIcon name="whatsapp" /><span>Discuss the trip</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </button>
          <p className={styles.requestNote} id="gpt-campaign-request-note">Your choice opens a message to our team. Nothing is booked or sent automatically.</p>
        </div>
      </form>
    </section>
  );
}
