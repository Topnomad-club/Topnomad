"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { Nav } from "@/components/navigation/Nav";
import { ContactChannelField } from "./ContactChannelField";
import {
  APPLY_BOOKING_URL,
  APPLY_BUDGETS,
  APPLY_CONCERNS,
  APPLY_CONCERNS_MAX,
  APPLY_CONCIERGE_LEVELS,
  APPLY_COUNTRIES,
  APPLY_DESTINATIONS_MAX,
  APPLY_GROUP_SIZES,
  APPLY_MIN_QUALIFYING_BUDGET,
  APPLY_PREMIUM_SERVICES,
  APPLY_PURPOSES,
  APPLY_STEPS,
  APPLY_TRAVELLER_TYPES,
  APPLY_TRUST,
  CONTACT,
  EMAIL_RE,
} from "@/lib/content";
import { ease, duration } from "@/motion/easing";
import s from "./ApplyPage.module.css";
import { CurrencyAttribution, useCurrencyPricing } from "@/components/gpt_currency/gpt_Currency";
import { formatPrice } from "@/lib/gpt_currency";

/* ==========================================================================
   THIS IS WHAT EVERY "PLAN YOUR TRIP" / "PLAN MY TRIP" CTA OPENS, AND THE
   CLIENT HAS RULED ON IT TWICE. The September strategy review (item 11)
   called this gated three-step flow the single item costing the most leads —
   full name, email and a WhatsApp/Telegram number before anything is shared,
   plus "invite-only membership" copy against a homepage promising "a
   conversation, not a form" — and on 15 Sept those CTAs were repointed at
   the one-step enquiry form. On 16 Sept the client REVERSED that and asked
   for this form back, and in the same breath moved the exclusivity copy the
   review wanted deleted onto the landing page as its opening statement (see
   LINES in components/editorial-statement/EditorialStatement.tsx).

   So the gate is the positioning, deliberately. Do not repoint these CTAs
   again without the client asking. The conversion argument against it is
   recorded above and in Website Documents/Top_Nomad_Dev_Brief_2.html if it
   ever needs re-reading.

   /apply — "Request an Invitation." Rebuilt from the client's own spec
   (TNC_Consultation_Form_v4.html, 27 Aug) into this site's own design
   system, structured around the layout the client asked to replicate: a
   sticky top bar (title + Cancel/Continue) and a left VERTICAL stepper —
   numbered circles on a connecting line — next to the step's own fields,
   rather than the source doc's two-column "branding panel beside the
   form" layout. The content, the fields, the copy, and the qualification
   logic are the client's; the structure and every visual value are this
   site's.

   THIS IS A QUALIFICATION FUNNEL, NOT A CONTACT FORM. Three steps feed one
   decision — see APPLY_MIN_QUALIFYING_BUDGET in lib/content.ts and the
   same gate re-applied in app/api/tnc-intake/route.ts — which is why the
   result is a routing decision (book a call / a soft decline), not a
   generic "thanks, we'll be in touch."

   See lib/content.ts's own header: the WhatsApp/Telegram contact channel is
   confirmed scoped to this form only, and APPLY_BOOKING_URL is a real,
   confirmed Calendly link, not a placeholder. */

type Status = "form" | "submitting" | "validated" | "declined";

const emptyErrors = () => ({} as Record<string, boolean>);

export function ApplyPage() {
  const reduce = useReducedMotion();
  const [stepIndex, setStepIndex] = useState(0);
  const [values, setValues] = useState<Record<string, string>>({});
  const [concerns, setConcerns] = useState<string[]>([]);
  const [premium, setPremium] = useState<string[]>([]);
  const [destinations, setDestinations] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, boolean>>(emptyErrors());
  const [status, setStatus] = useState<Status>("form");
  const [sendError, setSendError] = useState<string | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const set = (key: string) => (v: string) => setValues((prev) => ({ ...prev, [key]: v }));
  const toggle = (list: string[], setList: (v: string[]) => void, value: string, max?: number) => {
    if (list.includes(value)) {
      setList(list.filter((v) => v !== value));
    } else {
      if (max && list.length >= max) return;
      setList([...list, value]);
    }
  };

  /* Each step's own gate — the exact fields TNC_Consultation_Form_v4.html
     validates, kept as one function per step rather than one giant
     validator, so a step can never silently block on a field that isn't
     even shown yet. */
  const validators: Record<number, () => boolean> = {
    0: () => {
      const e: Record<string, boolean> = {};
      if (!values.name?.trim()) e.name = true;
      /* `.includes("@")` used to be the whole check — it passed "a@b" with
         no domain, no TLD, nothing after the @ at all. Switched to the same
         EMAIL_RE every other form and both API routes already validate
         against, 18 Sept: "on every form enforce validation" means the same
         rule everywhere, not a looser one here by accident. */
      if (!values.email?.trim() || !EMAIL_RE.test(values.email.trim())) e.email = true;
      /* WhatsApp/Telegram is no longer required — strategy review item 13,
         15 Sept: "email should be the only required contact field" across
         every lead form on the site. Kept out of this gate entirely so it
         can never block Continue; must stay in sync with the same relaxed
         check in app/api/tnc-intake/route.ts. */
      if (!values.travellerType) e.travellerType = true;
      setErrors(e);
      return Object.keys(e).length === 0;
    },
    1: () => {
      const e: Record<string, boolean> = {};
      if (destinations.length === 0) e.destinations = true;
      if (!values.groupSize) e.groupSize = true;
      if (!values.purpose) e.purpose = true;
      setErrors(e);
      return Object.keys(e).length === 0;
    },
    2: () => {
      const e: Record<string, boolean> = {};
      if (!values.budget) e.budget = true;
      setErrors(e);
      return Object.keys(e).length === 0;
    },
  };

  const goTo = (n: number) => {
    setStepIndex(n);
    topRef.current?.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
  };

  const onContinue = () => {
    if (!validators[stepIndex]()) return;
    if (stepIndex < APPLY_STEPS.length - 1) {
      goTo(stepIndex + 1);
    } else {
      submit();
    }
  };

  const submit = async () => {
    setStatus("submitting");
    setSendError(null);
    const payload = {
      name: values.name?.trim() ?? "",
      email: values.email?.trim() ?? "",
      whatsapp: values.whatsapp?.trim() ?? "",
      traveller_type: values.travellerType ?? "",
      destinations: destinations.join(", "),
      group_size: values.groupSize ?? "",
      purpose: values.purpose ?? "",
      concerns: concerns.join(", "),
      budget: values.budget ?? "",
      concierge: values.concierge ?? "",
      premium: premium.join(", "),
      timestamp: new Date().toISOString(),
    };
    try {
      const res = await fetch("/api/tnc-intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setStatus(data.routing === "NOT_VALIDATED" ? "declined" : "validated");
    } catch {
      /* Never strand a visitor on a spinner over a network hiccup — the
         SAME gate the server applies (see lib/content.ts) decides the
         fallback, so this can never disagree with what the server would
         have said. Flagged to the visitor as an unsent record, not
         papered over as a normal result. */
      setSendError(
        `We couldn't reach our server, so this hasn't been recorded yet. Your result below is provisional: please also reach us directly at ${CONTACT.email}.`
      );
      setStatus(values.budget === APPLY_MIN_QUALIFYING_BUDGET ? "declined" : "validated");
    }
  };

  return (
    <div className={s.page}>
      {/* The site's own nav, exactly as /enquire carries it — the hamburger,
          the mark linking home, the full section list. This page's own
          Cancel/Back/Continue bar below is the WIZARD's chrome, not a
          replacement for the site's own way back; the client asked for
          both to be genuinely present, 27 Aug, after the first build only
          had a plain text link standing in for it. */}
      <div className={s.navWrap}>
        <Nav light />
      </div>

      <TopBar
        stepIndex={stepIndex}
        status={status}
        onBack={() => goTo(stepIndex - 1)}
        onContinue={onContinue}
      />

      <div className={s.body} ref={topRef}>
        <Stepper stepIndex={stepIndex} status={status} />

        {/* `layout` on the motion.div lets Framer measure and animate the
            PANEL's own height across the swap, instead of it jumping —
            Profile/Itinerary/Investment are meaningfully different
            heights, and the result screen shorter again. One
            AnimatePresence covers the step swaps AND the hand-off into the
            result screen, so arriving at a decision reads as the same
            continuous motion as advancing a step, not a different system
            taking over at the end. */}
        <motion.main className={s.panel} layout="position" transition={{ duration: duration.step, ease: ease.movement }}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={status === "form" || status === "submitting" ? stepIndex : "result"}
              layout
              initial={reduce ? false : { opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0, transition: { duration: duration.step, ease: ease.entrance } }}
              exit={reduce ? undefined : { opacity: 0, x: -16, transition: { duration: 0.15, ease: ease.exit } }}
            >
              {status === "form" || status === "submitting" ? (
                <>
                  {stepIndex === 0 && (
                    <StepProfile values={values} set={set} errors={errors} />
                  )}
                  {stepIndex === 1 && (
                    <StepItinerary
                      values={values}
                      set={set}
                      errors={errors}
                      destinations={destinations}
                      setDestinations={setDestinations}
                      concerns={concerns}
                      toggleConcern={(v) => toggle(concerns, setConcerns, v, APPLY_CONCERNS_MAX)}
                    />
                  )}
                  {stepIndex === 2 && (
                    <StepInvestment
                      values={values}
                      set={set}
                      errors={errors}
                      premium={premium}
                      togglePremium={(v) => toggle(premium, setPremium, v)}
                    />
                  )}
                </>
              ) : (
                <ResultScreen status={status} sendError={sendError} />
              )}
            </motion.div>
          </AnimatePresence>
        </motion.main>
        <CurrencyAttribution />
      </div>
    </div>
  );
}

/* --- top bar -------------------------------------------------------------
   Sticky, matching the reference: title left, Cancel/Continue right — Back
   added as a quiet third action rather than duplicated in the step content,
   so navigation lives in exactly one place. */
function TopBar({
  stepIndex,
  status,
  onBack,
  onContinue,
}: {
  stepIndex: number;
  status: Status;
  onBack: () => void;
  onContinue: () => void;
}) {
  const isLast = stepIndex === APPLY_STEPS.length - 1;
  const done = status !== "form" && status !== "submitting";
  return (
    <header className={s.topBar}>
      {/* Not a link — Nav's own mark above already goes home; a second
          "go home" affordance here would just be the same action twice. */}
      <p className={s.topBarTitle}>Request an Invitation</p>
      {!done && (
        <div className={s.topBarActions}>
          {stepIndex > 0 && (
            <button type="button" className={s.btnBack} onClick={onBack}>
              Back
            </button>
          )}
          <Link href="/" className={s.btnCancel}>
            Cancel
          </Link>
          <button
            type="button"
            className={s.btnPrimary}
            onClick={onContinue}
            disabled={status === "submitting"}
          >
            {status === "submitting" ? "Sending…" : isLast ? "Review my fit" : "Continue"}
          </button>
        </div>
      )}
      {done && (
        <Link href="/" className={s.btnCancel}>
          Back to the homepage
        </Link>
      )}
    </header>
  );
}

/* --- left stepper ---------------------------------------------------------
   The pattern the client asked to replicate: numbered circles on a
   connecting vertical line, one label each. Active gets the accent ring;
   completed gets a check in the success colour, kept distinct from the
   active accent so "done" and "current" never read as the same state. */
function Stepper({ stepIndex, status }: { stepIndex: number; status: Status }) {
  const complete = status !== "form" && status !== "submitting";
  return (
    <nav className={s.stepper} aria-label="Application progress">
      <ul className={s.stepList}>
        {APPLY_STEPS.map((step, i) => {
          const isDone = complete || i < stepIndex;
          const isActive = !complete && i === stepIndex;
          return (
            <li key={step.id} className={s.stepperItem}>
              <span
                className={s.stepperDot}
                data-done={isDone || undefined}
                data-active={isActive || undefined}
                aria-hidden="true"
              >
                {isDone ? (
                  <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                    <path d="M1 4l2.8 2.8L9 1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  i + 1
                )}
              </span>
              <span className={s.stepperLabel} data-active={isActive || undefined}>
                {step.label}
              </span>
              {i < APPLY_STEPS.length - 1 && (
                <span className={s.stepperLine} data-done={isDone || undefined} aria-hidden="true" />
              )}
            </li>
          );
        })}
      </ul>

      <ul className={s.trustList}>
        {APPLY_TRUST.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </nav>
  );
}

/* --- shared field bits ---------------------------------------------------- */
function StepHeader({ index }: { index: number }) {
  const step = APPLY_STEPS[index];
  return (
    <div className={s.stepHeader}>
      <p className={s.stepCount}>
        Step {index + 1} of {APPLY_STEPS.length}: {step.label}
      </p>
      <h1 className={`display ${s.stepTitle}`}>{step.title}</h1>
      <p className={s.stepDesc}>{step.desc}</p>
    </div>
  );
}

/* A REAL <label>, NOT A <span> — the first build's label text had no
   programmatic association with its input at all, which is invisible with
   a mouse and a real defect with a screen reader (caught while wiring up
   Playwright's own `getByLabel`, which relies on the exact same
   association any assistive tech does).

   TWO SHAPES, because this form has two kinds of field. `htmlFor` is for
   the simple case — one label, one native input — and wraps a real
   `<label>` around it, exactly like EnquiryPage.module.css's own `.field`
   already does elsewhere on the site. Composite fields (radio/checkbox
   card groups, the destination picker, the contact-channel switcher) have
   no single input to point a `<label for>` at, so those render as
   `role="group"` with `aria-labelledby` instead — a `<label>` wrapping a
   multi-control widget would make clicking ANYWHERE in it try to focus
   only the first control, which is wrong for all of them. */
function Field({
  label,
  required,
  hint,
  error,
  htmlFor,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: boolean;
  htmlFor?: string;
  children: React.ReactNode;
}) {
  const labelId = useId();
  const labelContent = (
    <>
      {label}
      {required && <span className={s.req}> *</span>}
    </>
  );

  return (
    <div
      className={s.field}
      data-error={error || undefined}
      role={htmlFor ? undefined : "group"}
      aria-labelledby={htmlFor ? undefined : labelId}
    >
      {htmlFor ? (
        <label htmlFor={htmlFor} className={s.fieldLabel}>
          {labelContent}
        </label>
      ) : (
        <span id={labelId} className={s.fieldLabel}>
          {labelContent}
        </span>
      )}
      {children}
      {hint && !error && <p className={s.fieldHint}>{hint}</p>}
      {error && <p className={s.fieldError}>This one's needed to continue.</p>}
    </div>
  );
}

function RadioCards<T extends string>({
  name,
  options,
  value,
  onChange,
  columns = 1,
}: {
  name: string;
  options: readonly { value: T; label: string; hint?: string }[];
  value: string | undefined;
  onChange: (v: string) => void;
  columns?: 1 | 2;
}) {
  return (
    <div className={s.cardOptions} data-cols={columns}>
      {options.map((opt) => (
        <label key={opt.value} className={s.cardOpt} data-checked={value === opt.value || undefined}>
          <input
            type="radio"
            name={name}
            value={opt.value}
            checked={value === opt.value}
            onChange={() => onChange(opt.value)}
          />
          <span className={s.cardMarker} data-shape="round" aria-hidden="true" />
          <span className={s.cardText}>
            {opt.label}
            {opt.hint && <small>{opt.hint}</small>}
          </span>
        </label>
      ))}
    </div>
  );
}

function CheckCards({
  name,
  options,
  selected,
  onToggle,
}: {
  name: string;
  options: readonly { value: string; label: string }[];
  selected: string[];
  onToggle: (v: string) => void;
}) {
  return (
    <div className={s.cardOptions}>
      {options.map((opt) => (
        <label key={opt.value} className={s.cardOpt} data-checked={selected.includes(opt.value) || undefined}>
          <input
            type="checkbox"
            name={name}
            value={opt.value}
            checked={selected.includes(opt.value)}
            onChange={() => onToggle(opt.value)}
          />
          <span className={s.cardMarker} data-shape="square" aria-hidden="true" />
          <span className={s.cardText}>{opt.label}</span>
        </label>
      ))}
    </div>
  );
}

/* --- destination multi-select --------------------------------------------
   Same click-outside/Escape pattern already established for the date-range
   field on /enquire (components/enquiry/DateRangeField.tsx) — one
   interaction language for "a popover that picks several things" across
   both forms. */
function DestinationPicker({
  selected,
  setSelected,
  error,
}: {
  selected: string[];
  setSelected: (v: string[]) => void;
  error?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const filtered = useMemo(
    () => APPLY_COUNTRIES.filter((c) => c.toLowerCase().includes(query.toLowerCase())),
    [query]
  );

  const toggleCountry = (c: string) => {
    if (selected.includes(c)) {
      setSelected(selected.filter((v) => v !== c));
    } else {
      if (selected.length >= APPLY_DESTINATIONS_MAX) return;
      setSelected([...selected, c]);
    }
  };

  return (
    <div className={s.msWrap} ref={wrapRef}>
      <button
        type="button"
        className={s.msTrigger}
        data-empty={selected.length === 0 || undefined}
        data-error={error || undefined}
        aria-expanded={open}
        onClick={() => {
          setOpen((v) => !v);
          if (!open) requestAnimationFrame(() => searchRef.current?.focus());
        }}
      >
        {selected.length ? `${selected.length} destination${selected.length > 1 ? "s" : ""} selected` : "Choose your destinations"}
        <svg width="12" height="8" viewBox="0 0 12 8" fill="none" className={s.msChevron} data-open={open || undefined}>
          <path d="M1 1l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>

      {open && (
        <div className={s.msDropdown}>
          <input
            ref={searchRef}
            type="text"
            className={s.msSearch}
            placeholder="Search country…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className={s.msList}>
            {filtered.map((c) => (
              <button
                type="button"
                key={c}
                className={s.msItem}
                data-selected={selected.includes(c) || undefined}
                onClick={() => toggleCountry(c)}
              >
                <span className={s.msItemCheck} aria-hidden="true" />
                {c}
              </button>
            ))}
          </div>
        </div>
      )}

      {selected.length > 0 && (
        <div className={s.badges}>
          {selected.map((c) => (
            <span key={c} className={s.badge}>
              {c}
              <button type="button" className={s.badgeX} onClick={() => toggleCountry(c)} aria-label={`Remove ${c}`}>
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/* --- steps ------------------------------------------------------------- */
function StepProfile({
  values,
  set,
  errors,
}: {
  values: Record<string, string>;
  set: (k: string) => (v: string) => void;
  errors: Record<string, boolean>;
}) {
  return (
    <>
      <StepHeader index={0} />

      <div className={s.fieldRow}>
        <Field label="Full name" htmlFor="apply-name" required error={errors.name}>
          <input id="apply-name" type="text" value={values.name ?? ""} onChange={(e) => set("name")(e.target.value)} />
        </Field>
        <Field label="Email address" htmlFor="apply-email" required error={errors.email}>
          <input id="apply-email" type="email" value={values.email ?? ""} onChange={(e) => set("email")(e.target.value)} />
        </Field>
      </div>

      {/* No longer required — strategy review item 13, 15 Sept. Label
          matches the enquiry form's own "Phone (optional)" convention
          (components/enquiry/EnquiryPage.tsx) rather than inventing a new
          way of marking an optional field. `errors.whatsapp` is never set
          by the validator above now, so this can still surface a format
          error from ContactChannelField itself without ever blocking on
          emptiness. */}
      <Field label="WhatsApp / Telegram (optional)" error={errors.whatsapp}>
        <ContactChannelField onChange={set("whatsapp")} error={errors.whatsapp} />
      </Field>

      <Field label="Which profile best describes you?" required error={errors.travellerType}>
        <RadioCards
          name="travellerType"
          options={APPLY_TRAVELLER_TYPES}
          value={values.travellerType}
          onChange={set("travellerType")}
        />
      </Field>

      <p className={s.insight}>
        <strong>We hear you.</strong> Poor service delivery is a recurring complaint: from customs to
        hotels, many experiences are marred by untrained staff. We fix that before you arrive.
      </p>
    </>
  );
}

function StepItinerary({
  values,
  set,
  errors,
  destinations,
  setDestinations,
  concerns,
  toggleConcern,
}: {
  values: Record<string, string>;
  set: (k: string) => (v: string) => void;
  errors: Record<string, boolean>;
  destinations: string[];
  setDestinations: (v: string[]) => void;
  concerns: string[];
  toggleConcern: (v: string) => void;
}) {
  return (
    <>
      <StepHeader index={1} />

      {/* Founder revision list item 3: fold the "Up to N" hint into the label
          itself, in brackets, instead of a separate hint line below the field. */}
      <Field label={`Destinations (select up to ${APPLY_DESTINATIONS_MAX} countries)`} required error={errors.destinations}>
        <DestinationPicker selected={destinations} setSelected={setDestinations} error={errors.destinations} />
      </Field>

      <Field label="Group size, including yourself" htmlFor="apply-groupsize" required error={errors.groupSize}>
        <span className={s.selectWrap}>
          <select id="apply-groupsize" value={values.groupSize ?? ""} onChange={(e) => set("groupSize")(e.target.value)}>
            <option value="" disabled>
              Select group size
            </option>
            {APPLY_GROUP_SIZES.map((g) => (
              <option key={g.value} value={g.value}>
                {g.label}
              </option>
            ))}
          </select>
        </span>
      </Field>

      <Field label="Main goal of this trip" required error={errors.purpose}>
        <RadioCards name="purpose" options={APPLY_PURPOSES} value={values.purpose} onChange={set("purpose")} columns={2} />
      </Field>

      {/* "in Africa" dropped, 19 Sept — the client widened APPLY_COUNTRIES
          (lib/content.ts) to every country the same day, so a label naming
          one continent for a form that no longer scopes to one would be
          stale the moment it shipped. */}
      <Field label="Biggest concerns about travelling" hint={`Select up to ${APPLY_CONCERNS_MAX}`}>
        <CheckCards name="concern" options={APPLY_CONCERNS} selected={concerns} onToggle={toggleConcern} />
      </Field>

      <p className={s.insight}>
        <strong>A real client experience:</strong> "Day one, the car broke down, abandoned to find our
        own transportation while the paid tour left us stranded." We guarantee a response team for the
        duration of your journey.
      </p>
    </>
  );
}

function StepInvestment({
  values,
  set,
  errors,
  premium,
  togglePremium,
}: {
  values: Record<string, string>;
  set: (k: string) => (v: string) => void;
  errors: Record<string, boolean>;
  premium: string[];
  togglePremium: (v: string) => void;
}) {
  const pricing = useCurrencyPricing();
  // Keep the submitted USD band IDs unchanged: server qualification and email
  // routing continue to use the exact same business thresholds.
  const budgetOptions = APPLY_BUDGETS.map((option) => {
    if (pricing.usdRate === null) return { ...option, label: `${option.label} USD` };
    const money = (amount: number) => formatPrice(amount, pricing, "USD");
    const label = option.minUsd === null ? `Under ${money(option.maxUsd!)}`
      : option.maxUsd === null ? `Above ${money(option.minUsd)}`
        : `${money(option.minUsd)} to ${money(option.maxUsd)}`;
    return { ...option, label };
  });
  return (
    <>
      <StepHeader index={2} />

      <Field label="Estimated budget per person" required error={errors.budget}>
        <RadioCards name="budget" options={budgetOptions} value={values.budget} onChange={set("budget")} />
      </Field>

      <Field label="How important is a dedicated concierge & emergency response?">
        <RadioCards name="concierge" options={APPLY_CONCIERGE_LEVELS} value={values.concierge} onChange={set("concierge")} />
      </Field>

      <Field label="Which premium services matter most?" hint="Select all that apply">
        <CheckCards name="premium" options={APPLY_PREMIUM_SERVICES} selected={premium} onToggle={togglePremium} />
      </Field>

      <p className={s.insight}>
        <strong>Most international travel is business-related.</strong> We specialise in
        converting business itineraries into seamless, curated experiences that go beyond the boardroom.
      </p>
    </>
  );
}

/* --- result ---------------------------------------------------------------
   Two real outcomes — VALIDATED and NOT_VALIDATED, both returned by
   app/api/tnc-intake/route.ts. The source spec's third state ("hold for
   review") is left out: nothing in the spec's own routing logic ever
   produces it, so building it would be a screen with no way to reach it. */
function ResultScreen({ status, sendError }: { status: Status; sendError: string | null }) {
  if (status === "validated") {
    return (
      <div className={s.result}>
        <span className={s.resultMark} data-tone="gold" aria-hidden="true">
          ✦
        </span>
        <h1 className={`display ${s.resultTitle}`}>You&rsquo;re a strong fit for Top Nomads Club.</h1>
        <p className={s.resultBody}>
          Your travel profile and investment align with our curated concierge service. Book your private
          consultation below. Our team will review your profile before the call.
        </p>
        {sendError && <p className={s.resultWarning}>{sendError}</p>}
        <a href={APPLY_BOOKING_URL} target="_blank" rel="noreferrer" className={s.resultCta}>
          Book my consultation ↗
        </a>
        <p className={s.resultNote}>Complimentary · 30 minutes</p>
      </div>
    );
  }

  return (
    <div className={s.result}>
      <span className={s.resultMark} data-tone="sage" aria-hidden="true">
        ◈
      </span>
      {/* Not a rejection — the submission has already reached the team the
         same as any enquiry (see app/api/tnc-intake/route.ts: it emails
         regardless of routing). What this screen declines is a booked
         CONSULTATION at the concierge tier, not the conversation itself,
         and the copy has to say that plainly rather than reading as a
         door closing. Client's direction, 27 Aug. */}
      <h1 className={`display ${s.resultTitle}`}>Thank you. This has reached our team.</h1>
      <p className={s.resultBody}>
        Our concierge consultations are built around a higher investment tier, so we
        won&rsquo;t book a paid call for this one just yet. What you&rsquo;ve told us here still
        reaches us as a genuine enquiry, the same as any other, and we reply to every one.
      </p>
      {sendError && <p className={s.resultWarning}>{sendError}</p>}
      <Link href="/#footer" className={s.resultCta}>
        Follow our socials
      </Link>
      <p className={s.resultNote}>When your plans grow, so does our door. We&rsquo;ll be here.</p>
    </div>
  );
}
