"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { campaigns } from "@/lib/gpt_campaigns";
import { Money, CurrencyNote, useCurrencyPricing } from "@/components/gpt_currency/gpt_Currency";
import { baseBudget, displayBudget, formatPrice, currencyDigits } from "@/lib/gpt_currency";
import { campaignCustomTripUrl } from "../gpt_campaign/gpt_campaignRequests";
import { CampaignMotion } from "../gpt_campaign/gpt_CampaignMotion";
import { TransitionLink } from "@/components/page-transition/TransitionLink";
import { Footer } from "@/components/footer/Footer";
import { EMPTY_TRIP_FILTERS, TRIP_COUNTRIES, TRIP_REGIONS, filterTrips, parseTripFilters, tripBudgetError, tripFilterParams, type TripFilters } from "./gpt_tripCatalogue";
import styles from "./gpt_TripsIndex.module.css";
import { observeTripCards } from "./gpt_cardReveal";

function Arrow() { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6" /></svg>; }
function SearchIcon() { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></svg>; }

function FilterFields({ value, change, prefix }: { value: TripFilters; change: (next: TripFilters) => void; prefix: string }) {
  const pricing = useCurrencyPricing();
  const step = String(10 ** -currencyDigits(pricing.currency));
  const toggle = (field: "countries" | "regions", item: string, checked: boolean) => change({ ...value, [field]: checked ? [...value[field], item] : value[field].filter((entry) => entry !== item) });
  return <div className={styles.filterFields}>
    <fieldset><legend>Country</legend><div className={styles.checks}>
      {TRIP_COUNTRIES.map((country) => <label key={country}><input type="checkbox" name="country" value={country} checked={value.countries.includes(country)} onChange={(event) => toggle("countries", country, event.target.checked)} />{country}</label>)}
    </div></fieldset>
    <fieldset><legend>Region</legend><div className={styles.checks}>
      {TRIP_REGIONS.map((region) => <label key={region}><input type="checkbox" name="region" value={region} checked={value.regions.includes(region)} onChange={(event) => toggle("regions", region, event.target.checked)} />{region}</label>)}
    </div></fieldset>
    <fieldset className={styles.budget} disabled={pricing.ngnRate === null}><legend>Budget per person</legend><p>Full package price in {pricing.currency}, not the deposit.{pricing.ngnRate === null && " Budget filtering is temporarily unavailable."}</p>
      <input type="hidden" name="budgetCurrency" value={pricing.currency} />
      <div><label htmlFor={`${prefix}-min`}>Minimum ({pricing.currency})<input id={`${prefix}-min`} name="min" type="number" min="0" max="999999999999" step={step} inputMode="decimal" value={value.min} onChange={(event) => change({ ...value, min: event.target.value })} /></label>
      <label htmlFor={`${prefix}-max`}>Maximum ({pricing.currency})<input id={`${prefix}-max`} name="max" type="number" min="0" max="999999999999" step={step} inputMode="decimal" value={value.max} onChange={(event) => change({ ...value, max: event.target.value })} /></label></div>
    </fieldset>
  </div>;
}

export default function TripsIndex({ initialFilters }: { initialFilters: TripFilters }) {
  const pricing = useCurrencyPricing();
  const localDraft = useCallback((value: TripFilters) => ({ ...value, min: displayBudget(value.min, pricing), max: displayBudget(value.max, pricing) }), [pricing]);
  const featured = campaigns[0];
  const [filters, setFilters] = useState(initialFilters);
  const [draft, setDraft] = useState(() => localDraft(initialFilters));
  const [search, setSearch] = useState(initialFilters.q);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(tripBudgetError(initialFilters));
  const dialog = useRef<HTMLDialogElement>(null);
  const filterButton = useRef<HTMLButtonElement>(null);
  const details = useRef<HTMLDetailsElement>(null);
  const resultsRef = useRef<HTMLUListElement>(null);
  const revealedCards = useRef(new Set<string>());
  const mounted = useRef(false);
  const results = filterTrips(filters, campaigns, pricing);
  const activeCount = filters.countries.length + filters.regions.length + Number(Boolean(filters.min || filters.max));
  const signature = tripFilterParams(filters).toString();

  const commit = useCallback((next: TripFilters, replace = false) => {
    const clean = parseTripFilters(tripFilterParams(next));
    setFilters(clean); setDraft(localDraft(clean)); setSearch(clean.q); setError("");
    const query = tripFilterParams(clean).toString();
    const url = `/campaigns${query ? `?${query}` : ""}${window.location.hash}`;
    if (window.location.pathname + window.location.search + window.location.hash !== url) {
      window.history[replace ? "replaceState" : "pushState"](window.history.state, "", url);
    }
  }, [localDraft]);

  useEffect(() => {
    setReady(true);
    // Normalize a native GET's local budget once, before any history traversal.
    if (new URLSearchParams(window.location.search).has("budgetCurrency")) commit(initialFilters, true);
    const pop = () => {
      if (window.location.pathname !== "/campaigns") return;
      const next = parseTripFilters(new URLSearchParams(window.location.search));
      setFilters(next); setDraft(localDraft(next)); setSearch(next.q); setError("");
    };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, [localDraft, commit, initialFilters]);

  useEffect(() => {
    if (search === filters.q) return;
    const timer = window.setTimeout(() => commit({ ...filters, q: search }, true), 220);
    return () => window.clearTimeout(timer);
  }, [search, filters, commit]);

  useEffect(() => {
    if (!mounted.current) { mounted.current = true; return; }
    // A filtered result count changes the footer's native document position.
    let alive = true;
    void import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => { if (alive) ScrollTrigger.refresh(); });
    return () => { alive = false; };
  }, [signature]);

  useEffect(() => {
    if (!resultsRef.current) return;
    return observeTripCards(resultsRef.current, revealedCards.current);
  }, [signature]);

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const issue = tripBudgetError(draft);
    if (issue) { setError(issue); return; }
    commit({ ...draft, q: search, min: baseBudget(draft.min, pricing), max: baseBudget(draft.max, pricing) });
    if (details.current) details.current.open = false;
    dialog.current?.close();
  }

  const actionLinks = (slug: string, prefix: string) => <div className={styles.actions}>
    <TransitionLink className={styles.primary} id={`gpt-trip-${prefix}-${slug}`} href={`/campaigns/${slug}`}>View trip <Arrow /></TransitionLink>
  </div>;
  const filterForm = (prefix: string) => <form action="/campaigns" method="get" onSubmit={apply}>
    <input type="hidden" name="q" value={search} /><input type="hidden" name="sort" value={filters.sort} />
    <FilterFields value={draft} change={setDraft} prefix={prefix} />
    {error && <p className={styles.error} role="alert">{error}</p>}
    <div className={styles.filterActions}><button type="button" onClick={() => { setDraft({ ...EMPTY_TRIP_FILTERS, q: search, sort: filters.sort }); setError(""); }}>Clear filters</button><button className={styles.primary} type="submit">Apply filters</button></div>
  </form>;

  return <>
    <CampaignMotion>
    <main id="gpt-trips-main" className={styles.page} data-trips-ready={ready ? "true" : "false"}>
      <section className={styles.featured} aria-labelledby="gpt-trips-heading">
        <header className={styles.header}>
          <TransitionLink id="gpt-trips-home" className={styles.brand} href="/" aria-label="Top Nomad home"><Image src="/brand/logo-h-color.png" alt="Top Nomad" width={220} height={90} /></TransitionLink>
          <nav aria-label="Primary navigation"><a href="#gpt-trip-catalogue" aria-current="page">Trips</a><TransitionLink id="gpt-trips-back-home" href="/">Home</TransitionLink><a className={styles.primary} href={campaignCustomTripUrl(featured)} target="_blank" rel="noopener noreferrer">Plan a trip<span className={styles.srOnly}> on WhatsApp (opens in a new tab)</span></a></nav>
        </header>
        <div className={styles.intro}><h1 id="gpt-trips-heading" tabIndex={-1} data-campaign-display>Trips worth making.</h1><p data-campaign-copy>Considered journeys. The details, handled.</p></div>
        <div className={styles.featuredBody}>
          <div className={styles.featuredPhoto}><Image src={featured.hero.src} alt={featured.hero.alt} fill preload sizes="(max-width: 700px) 100vw, 62vw" quality={82} data-campaign-hero-image /></div>
          <div className={styles.featuredCopy}>
            <p className={styles.featureLabel}>Featured trip</p>
            <h2 data-campaign-display>{featured.title}</h2>
            <p className={styles.date}>{featured.dateLabel}</p>
            <p className={styles.promise}>{featured.promise}</p>
            <p className={styles.description}>{featured.introduction}</p>
            <p className={styles.price}><strong><Money amount={featured.price} /></strong><span>per person</span></p>
            <CurrencyNote />
            <p className={styles.availability}>Exact dates and availability on request.</p>
            {actionLinks(featured.slug, "featured")}
          </div>
        </div>
      </section>

      <section className={styles.catalogue} id="gpt-trip-catalogue" aria-labelledby="gpt-trips-catalogue-heading">
        <div className={styles.catalogueHeading}><h2 id="gpt-trips-catalogue-heading">Find your next journey.</h2><p>Browse the collection, or narrow it down.</p></div>
        <div className={styles.toolbar}>
          <form className={styles.search} action="/campaigns" method="get" role="search" onSubmit={(event) => { event.preventDefault(); commit({ ...filters, q: search }); }}>
            <SearchIcon /><label className={styles.srOnly} htmlFor="gpt-trip-search">Search trips by destination or country</label>
            <input id="gpt-trip-search" type="search" name="q" placeholder="Search trips" value={search} onChange={(event) => setSearch(event.target.value)} maxLength={120} />
            {filters.countries.map((country) => <input key={country} type="hidden" name="country" value={country} />)}
            {filters.regions.map((region) => <input key={region} type="hidden" name="region" value={region} />)}
            <input type="hidden" name="sort" value={filters.sort} /><input type="hidden" name="min" value={filters.min} /><input type="hidden" name="max" value={filters.max} />
            <button type="submit" aria-label="Search trips"><Arrow /></button>
          </form>
          <details ref={details} className={styles.filterDetails}><summary>Country, region & budget{activeCount ? ` (${activeCount})` : ""}</summary><div className={styles.filterPopover}>{filterForm("gpt-desktop-filter")}</div></details>
          <button ref={filterButton} type="button" className={styles.mobileFilters} onClick={() => { setDraft(localDraft(filters)); setError(""); dialog.current?.showModal(); }} aria-haspopup="dialog" aria-controls="gpt-trip-filter-dialog">Filters{activeCount ? ` (${activeCount})` : ""}</button>
          <form className={styles.sort} action="/campaigns" method="get" onSubmit={(event) => { event.preventDefault(); commit(filters); }}>
            <input type="hidden" name="q" value={filters.q} /><input type="hidden" name="min" value={filters.min} /><input type="hidden" name="max" value={filters.max} />
            {filters.countries.map((country) => <input key={country} type="hidden" name="country" value={country} />)}{filters.regions.map((region) => <input key={region} type="hidden" name="region" value={region} />)}
            <label htmlFor="gpt-trip-sort">Sort<span className={styles.srOnly}> trips</span></label><select id="gpt-trip-sort" name="sort" value={filters.sort} onChange={(event) => commit({ ...filters, sort: event.target.value as TripFilters["sort"] })}><option value="recommended">Featured first</option><option value="month">Departure month</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select><button className={styles.sortApply} type="submit" aria-label="Apply sort"><Arrow /></button>
          </form>
        </div>
        <div className={styles.resultMeta}>
          <div className={styles.chips}>
            {filters.q && <button type="button" onClick={() => commit({ ...filters, q: "" })}>Search: {filters.q}<span aria-hidden="true">×</span><span className={styles.srOnly}> Remove search</span></button>}
            {filters.countries.map((country) => <button type="button" key={country} onClick={() => commit({ ...filters, countries: filters.countries.filter((entry) => entry !== country) })}>{country}<span aria-hidden="true">×</span><span className={styles.srOnly}> Remove country</span></button>)}
            {filters.regions.map((region) => <button type="button" key={region} onClick={() => commit({ ...filters, regions: filters.regions.filter((entry) => entry !== region) })}>{region}<span aria-hidden="true">×</span><span className={styles.srOnly}> Remove region</span></button>)}
            {(filters.min || filters.max) && <button type="button" onClick={() => commit({ ...filters, min: "", max: "" })}>Budget: {filters.min ? formatPrice(Number(filters.min), pricing) : "Any"} to {filters.max ? formatPrice(Number(filters.max), pricing) : "any"}<span aria-hidden="true">×</span><span className={styles.srOnly}> Remove budget</span></button>}
            {(activeCount > 0 || filters.q) && <a href="/campaigns#gpt-trip-catalogue" onClick={(event) => { if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); commit(EMPTY_TRIP_FILTERS); }}>Clear filters</a>}
          </div>
          <p role="status" aria-live="polite" aria-atomic="true">{results.length} {results.length === 1 ? "trip" : "trips"} found</p>
        </div>
        {tripBudgetError(filters) && <p className={styles.error} role="alert">{tripBudgetError(filters)} Open filters to change your budget.</p>}
        <ul className={styles.grid} ref={resultsRef} aria-label="Available trip packages">
          {results.map((trip) => <li key={trip.slug} data-trip-card={trip.slug}><article>
            <div className={styles.tripPhoto}><Image src={trip.hero.src} alt={trip.hero.alt} fill sizes="(max-width: 700px) 45vw, (max-width: 1100px) 44vw, 30vw" quality={78} /></div>
            <h3>{trip.title}</h3><p className={styles.cardDate}>{trip.dateLabel}</p><p className={styles.cardPromise}>{trip.days} days</p>
            <p className={styles.cardPrice}><strong><Money amount={trip.price} /></strong><span>per person</span></p>
            {actionLinks(trip.slug, "catalogue")}
          </article></li>)}
        </ul>
        {!results.length && <div className={styles.empty}>
          <SearchIcon /><h3>No trips match your search.</h3><p>Try different filters, or plan a special trip.</p>
          <button className={styles.primary} type="button" disabled>Plan a special trip</button>
          <p className={styles.availability}>Online custom-trip planning is coming soon. You can discuss a trip with our team on WhatsApp below.</p>
          <a href="/campaigns#gpt-trip-catalogue" onClick={(event) => { if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); commit(EMPTY_TRIP_FILTERS); }}>Clear filters</a>
        </div>}
        <p className={styles.collectionNote}>Prices are per person for the full listed journey. Departure year, exact travel dates, inclusions and availability are confirmed with our team. Destination images are illustrative, not a list of included excursions.</p>
      </section>
      <section className={styles.custom} aria-labelledby="gpt-trips-custom-heading"><div><h2 id="gpt-trips-custom-heading">A different journey in mind?</h2><p>A single destination, different dates or a trip entirely your own. Tell us what you are looking for.</p></div><a className={styles.primary} href={campaignCustomTripUrl(featured)} target="_blank" rel="noopener noreferrer">Plan a trip <Arrow /><span className={styles.srOnly}> on WhatsApp (opens in a new tab)</span></a></section>
      <dialog ref={dialog} id="gpt-trip-filter-dialog" className={styles.dialog} aria-labelledby="gpt-trip-filter-title" onClose={() => filterButton.current?.focus({ preventScroll: true })} onClick={(event) => { if (event.target === dialog.current) dialog.current.close(); }}>
        <div className={styles.dialogHeader}><h2 id="gpt-trip-filter-title">Find your trip</h2><button type="button" onClick={() => dialog.current?.close()}>Close</button></div>{filterForm("gpt-mobile-filter")}
      </dialog>
    </main>
    </CampaignMotion>
    <Footer />
  </>;
}
