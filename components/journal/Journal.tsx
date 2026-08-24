"use client";

import { motion, useReducedMotion } from "framer-motion";
import { JOURNAL } from "@/lib/content";
import { ease } from "@/motion/easing";
import { inViewEarly } from "@/motion/presets";
import s from "./Journal.module.css";

/* "Motion should be quieter here." So this is the only section whose entrance
 * is opacity alone — no rise, no mask, no stagger beyond a slow one. Journal
 * sits second from bottom in §31's intensity ranking for a reason. */

export function Journal() {
  const reduce = useReducedMotion();
  const [lead, ...rest] = JOURNAL;

  return (
    <section className={s.section} id="journal" aria-labelledby="journal-h">
      <div className={s.head}>
        <div>
          <span className={`kicker ${s.kicker}`}>Also in this issue</span>
          <h2 id="journal-h" className={`display ${s.title}`}>
            What we&rsquo;re learning on the ground.
          </h2>
        </div>
        <a className={s.all} href="#journal">
          All entries
        </a>
      </div>

      <motion.article
        className={s.lead}
        initial={reduce ? false : { opacity: 0 }}
        whileInView={{ opacity: 1, transition: { duration: 0.9, ease: ease.entrance } }}
        viewport={inViewEarly}
      >
        <p className={s.meta}>
          {lead.category} · {lead.kind}
        </p>
        <div>
          <h3 className={`display ${s.leadTitle}`}>{lead.title}</h3>
          <p className={s.leadBody}>{lead.body}</p>
          <a className={s.read} href="#journal">
            Read
          </a>
        </div>
      </motion.article>

      {rest.map((entry, i) => (
        <motion.article
          key={entry.id}
          className={s.entry}
          initial={reduce ? false : { opacity: 0 }}
          whileInView={{
            opacity: 1,
            transition: { duration: 0.9, delay: 0.1 + i * 0.1, ease: ease.entrance },
          }}
          viewport={inViewEarly}
        >
          <p className={s.meta}>
            {entry.category} · {entry.kind}
          </p>
          <div>
            <h3 className={s.entryTitle}>{entry.title}</h3>
            <a className={s.read} href="#journal">
              Read
            </a>
          </div>
        </motion.article>
      ))}
    </section>
  );
}
