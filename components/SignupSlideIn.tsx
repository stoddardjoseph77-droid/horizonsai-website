"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import SignupForm from "@/components/SignupForm";
import { LS } from "@/lib/newsletter";
import { track } from "@/lib/analytics";

/* One slide-in per visitor. Rules (from the newsletter brief):
   - opens after 50% scroll or 25 seconds, whichever comes first; never on load, no exit-intent
   - once seen or dismissed, hidden for 30 days; never after signup
   - never on /book-a-call, /deals, /thank-you, or while an inline form is on screen */

const HIDE_DAYS = 30;
const DELAY_MS = 25_000;
const BLOCKED = [/^\/book-a-call/, /^\/deals\/?$/, /^\/thank-you/, /^\/real-estate/, /^\/api\//];

function readLS(k: string) {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}

function eligible() {
  if (readLS(LS.subscribed) === "1") return false;
  const seen = Number(readLS(LS.slideSeenAt) || 0);
  if (seen && Date.now() - seen < HIDE_DAYS * 864e5) return false;
  return true;
}

/** True when any inline signup form (not this slide-in) is in the viewport. */
function inlineFormVisible() {
  const vh = window.innerHeight;
  return Array.from(document.querySelectorAll<HTMLElement>("[data-hz-signup]")).some((el) => {
    if (el.closest("[data-hz-slide]")) return false;
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < vh && r.height > 0;
  });
}

export default function SignupSlideIn() {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [tucked, setTucked] = useState(false);
  const shown = useRef(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const blocked = BLOCKED.some((re) => re.test(pathname));

  useEffect(() => {
    if (blocked || shown.current || !eligible()) return;

    let wantOpen = false;

    const tryOpen = () => {
      wantOpen = true;
      if (shown.current || !eligible()) return cleanup();
      if (inlineFormVisible()) return; // retried on the next scroll
      // Pages without the site styles (the 404 page) would show it unstyled.
      if (!getComputedStyle(document.documentElement).getPropertyValue("--ink")) return cleanup();
      shown.current = true;
      try {
        localStorage.setItem(LS.slideSeenAt, String(Date.now()));
      } catch {
        /* storage blocked */
      }
      setOpen(true);
      track("newsletter_slidein_shown", { path: pathname });
      cleanup();
    };

    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const pct = max > 0 ? window.scrollY / max : 0;
      if (wantOpen || pct >= 0.5) tryOpen();
    };

    function cleanup() {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    }

    const timer = setTimeout(tryOpen, DELAY_MS);
    window.addEventListener("scroll", onScroll, { passive: true });
    return cleanup;
  }, [pathname, blocked]);

  // Close it if the visitor navigates to a page where it must not show.
  useEffect(() => {
    if (blocked && open) setOpen(false);
  }, [blocked, open]);

  // While an inline form is on screen, tuck an unused popup away so it does
  // not cover that form. One the visitor is filling in stays put.
  useEffect(() => {
    if (!open) return;
    const sync = () => {
      const card = cardRef.current;
      const unused =
        !!card && !!card.querySelector("input[name=email]") && !card.contains(document.activeElement);
      if (unused && readLS(LS.subscribed) === "1") return setOpen(false); // signed up inline
      setTucked(unused && inlineFormVisible());
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close("escape");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function close(how: string) {
    setOpen(false);
    try {
      localStorage.setItem(LS.slideSeenAt, String(Date.now()));
    } catch {
      /* storage blocked */
    }
    if (!done) track("newsletter_slidein_dismissed", { path: pathname, how });
  }

  if (!open) return null;

  return (
    <div
      ref={cardRef}
      className="hz nl-slide"
      style={tucked ? { display: "none" } : undefined}
      data-hz-slide
      data-lenis-prevent
      role="dialog"
      aria-modal="false"
      aria-label="Off-market deals newsletter"
    >
      <button type="button" className="nl-x" onClick={() => close("button")} aria-label="Close">
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>
      {/* Only this part scrolls, so the close button is always in reach. */}
      <div className="nl-scroll">
        <SignupForm placement="slide-in" variant="compact" as="h2" onComplete={() => setDone(true)} />
      </div>
    </div>
  );
}
