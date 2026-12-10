"use client";
import Image from "next/image";
import TransitionLink from "../gpt_TransitionLink";
import { useNavigationMenu } from "../gpt_useNavigationMenu";
export default function SiteNav() {
  const { headerRef, menuOpen, setMenuOpen } = useNavigationMenu();
  return (<header className="gpt-nav" ref={headerRef}>
        <a className="gpt-brand" href="/" aria-label="Top Nomads home">
          <Image src="/brand/gpt_logo_h_color.png" alt="Top Nomads" width={220} height={90} priority />
        </a>
        <div className="gpt-nav-right" data-menu-open={menuOpen || undefined}>
          <nav className="gpt-nav-links" aria-label="Primary navigation">
            <TransitionLink id="gpt-trips-nav-link" href="/campaigns">Trips</TransitionLink>
            <a href="/#services">Services</a>
            <a href="/#about">About</a>
          </nav>
          <button
            className="gpt-menu-button"
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="gpt-trips-expanded gpt-trips-mobile-menu"
            tabIndex={0}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
          </button>
        </div>
        <div id="gpt-trips-expanded" className="gpt-nav-expanded" data-open={menuOpen || undefined} aria-hidden={!menuOpen}>
          <nav aria-label="Expanded navigation">
            <TransitionLink id="gpt-menu-trips" href="/campaigns" tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)}>Trips</TransitionLink>
            <a href="/#services" tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)}>Services</a>
            <a href="/#about" tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)}>About</a>
            <a href="/#africa" tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)}>Africa</a>
            <a href="/#curated-tours" tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)}>Curated tours</a>
            <a href="/#how-it-works" tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)}>How it works</a>
          </nav>
          <TransitionLink id="gpt-trips-plan-cta" className="gpt-nav-expanded-cta" href="/plan" tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)}>Plan My Trip</TransitionLink>
          <button
            className="gpt-menu-button gpt-nav-expanded-close"
            type="button"
            aria-label="Close navigation"
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => setMenuOpen(false)}
          >
            <span />
            <span />
          </button>
        </div>
            <div id="gpt-trips-mobile-menu" className="gpt-mobile-menu" data-open={menuOpen || undefined} inert={!menuOpen} aria-hidden={!menuOpen}>
        <p className="gpt-menu-label">Explore Top Nomads</p>
        <div className="gpt-menu-primary">
          <TransitionLink id="gpt-trips-mobile-index" href="/campaigns" tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)}>Trips</TransitionLink>
          <a tabIndex={menuOpen ? 0 : -1} href="/#services" onClick={() => setMenuOpen(false)}>Services</a>
          <a tabIndex={menuOpen ? 0 : -1} href="/#about" onClick={() => setMenuOpen(false)}>About</a>
        </div>
        <div className="gpt-menu-secondary">
          <a tabIndex={menuOpen ? 0 : -1} href="/#africa" onClick={() => setMenuOpen(false)}><span>Africa</span><span aria-hidden="true">↗</span></a>
          <a tabIndex={menuOpen ? 0 : -1} href="/#curated-tours" onClick={() => setMenuOpen(false)}><span>Curated tours</span><span aria-hidden="true">↗</span></a>
          <a tabIndex={menuOpen ? 0 : -1} href="/#how-it-works" onClick={() => setMenuOpen(false)}><span>How it works</span><span aria-hidden="true">↗</span></a>
        </div>
        <TransitionLink id="gpt-trips-mobile-plan" tabIndex={menuOpen ? 0 : -1} className="gpt-menu-cta" href="/plan" onClick={() => setMenuOpen(false)}>Plan My Trip</TransitionLink>
      </div>

      </header>);
}
