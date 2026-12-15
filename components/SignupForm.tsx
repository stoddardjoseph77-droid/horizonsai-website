"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  ASSET_CLASSES,
  DEAL_SIZES,
  EMAIL_RE,
  LOOPS_FORM_ENDPOINT,
  LS,
  REGIONS,
  sourceFor,
  type Placement,
} from "@/lib/newsletter";
import { track } from "@/lib/analytics";

type Step = "email" | "buybox" | "done";

type Props = {
  placement: Placement;
  /** full: eyebrow, headline, subhead and proof line. compact: one line of copy. */
  variant?: "full" | "compact";
  /** Replaces the Step 1 headline (insight pages). */
  headline?: string;
  /** Hides the Step 1 subhead. */
  hideSub?: boolean;
  /** Called after Thank you shows (the slide-in uses it). */
  onComplete?: () => void;
  /** Heading level for Step 1, so the form fits the page outline. */
  as?: "h1" | "h2" | "h3";
};

function setLS(k: string, v: string) {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* storage blocked: the form still works */
  }
}

function getLS(k: string) {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}

export default function SignupForm({
  placement,
  variant = "full",
  headline,
  hideSub,
  onComplete,
  as: H = "h2",
}: Props) {
  const uid = useId();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [region, setRegion] = useState("");
  const [assets, setAssets] = useState<string[]>([]);
  const [dealSize, setDealSize] = useState("");
  const [notes, setNotes] = useState("");

  const step2Ref = useRef<HTMLHeadingElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = getLS(LS.email);
    if (saved) setEmail(saved);
  }, []);

  useEffect(() => {
    if (step === "buybox") step2Ref.current?.focus();
    if (step === "done") {
      doneRef.current?.focus();
      onComplete?.();
    }
    // onComplete is a callback prop; re-running on its identity is not wanted.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  async function submitEmail(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const em = email.trim().toLowerCase();
    if (!EMAIL_RE.test(em)) {
      setError("Enter a valid email address.");
      emailRef.current?.focus();
      return;
    }
    setError("");
    setBusy(true);
    const source = sourceFor(placement);
    const body = new URLSearchParams({ email: em, source });
    if (firstName.trim()) body.set("firstName", firstName.trim());
    try {
      const res = await fetch(LOOPS_FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });
      if (res.status === 429) {
        setError("Too many tries in a row. Wait a minute and try again.");
        return;
      }
      let data: { success?: boolean; message?: string } = {};
      try {
        data = await res.json();
      } catch {
        /* non-JSON response */
      }
      // A repeat signup is not an error for the visitor: let them update the buy box.
      const already = !data.success && /already/i.test(data.message || "");
      if (!data.success && !already) {
        setError(data.message || "Something went wrong. Please try again.");
        track("newsletter_signup_failed", { placement, source, message: data.message });
        return;
      }
      setEmail(em);
      setLS(LS.email, em);
      setLS(LS.subscribed, "1");
      track("newsletter_signup", { placement, source });
      setStep("buybox");
    } catch {
      setError("Could not reach the signup service. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function submitBuyBox(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!region && assets.length === 0 && !dealSize && !notes.trim()) {
      setStep("done");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/newsletter/buy-box", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, region, assetClasses: assets, dealSize, notes: notes.trim() }),
      });
      const data: { ok?: boolean; error?: string } = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not save your buy box. Please try again.");
        return;
      }
      track("newsletter_buybox_saved", {
        placement,
        region,
        assetCount: assets.length,
        dealSize,
      });
      setStep("done");
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function toggleAsset(a: string) {
    setAssets((cur) => (cur.includes(a) ? cur.filter((x) => x !== a) : [...cur, a]));
  }

  const errId = `${uid}-err`;
  const errorBox = (
    <p id={errId} className="nl-err" role="alert" aria-live="assertive">
      {error}
    </p>
  );

  return (
    <div className={`nl nl-${variant}`} data-hz-signup>
      {step === "email" && (
        <form onSubmit={submitEmail} noValidate>
          {variant === "full" && <p className="label nl-eye">Horizons off-market deals</p>}
          <H className={variant === "full" ? "nl-h display" : "nl-hc"}>
            {headline || "Off-market CRE deals, matched to your buy box."}
          </H>
          {!hideSub && (
            <p className="nl-sub">
              Every two weeks, the top off-market opportunities we&rsquo;re finding, filtered to
              your markets, asset class, and deal size. Full property details included.
            </p>
          )}
          <div className="nl-row">
            <div className="nl-f nl-f-email">
              <label htmlFor={`${uid}-email`}>Work email</label>
              <input
                ref={emailRef}
                id={`${uid}-email`}
                type="email"
                name="email"
                autoComplete="email"
                inputMode="email"
                placeholder="Work email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errId : undefined}
              />
            </div>
            <div className="nl-f nl-f-name">
              <label htmlFor={`${uid}-fn`}>
                First name <span className="nl-opt">(optional)</span>
              </label>
              <input
                id={`${uid}-fn`}
                type="text"
                name="firstName"
                autoComplete="given-name"
                placeholder="First name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </div>
            <button className="btn nl-btn" type="submit" disabled={busy} aria-busy={busy}>
              {busy ? "Sending…" : "Get the deals"}
            </button>
          </div>
          {errorBox}
          <p className="nl-micro">Free · Every two weeks · Unsubscribe anytime</p>
          {variant === "full" && (
            <p className="nl-proof">
              From the team behind 2,800+ opportunities delivered across all 50 states.
            </p>
          )}
        </form>
      )}

      {step === "buybox" && (
        <form onSubmit={submitBuyBox} noValidate>
          <H ref={step2Ref} tabIndex={-1} className={variant === "full" ? "nl-h display" : "nl-hc"}>
            You&rsquo;re in. Want deals matched to you?
          </H>
          <p className="nl-sub">
            Takes 10 seconds. Skip it and you&rsquo;ll get our top picks across all markets.
          </p>
          <div className="nl-grid">
            <div className="nl-f">
              <label htmlFor={`${uid}-region`}>Primary market / region</label>
              <select id={`${uid}-region`} value={region} onChange={(e) => setRegion(e.target.value)}>
                <option value="">Select a region</option>
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div className="nl-f">
              <label htmlFor={`${uid}-size`}>Typical deal size</label>
              <select id={`${uid}-size`} value={dealSize} onChange={(e) => setDealSize(e.target.value)}>
                <option value="">Select a size</option>
                {DEAL_SIZES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <fieldset className="nl-chips">
            <legend>Asset classes</legend>
            <div className="nl-chip-row">
              {ASSET_CLASSES.map((a) => {
                const on = assets.includes(a);
                return (
                  <label key={a} className={`nl-chip${on ? " on" : ""}`}>
                    <input type="checkbox" checked={on} onChange={() => toggleAsset(a)} />
                    <span>{a}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
          <div className="nl-f">
            <label htmlFor={`${uid}-notes`}>Anything else we should know about your buy box?</label>
            <textarea
              id={`${uid}-notes`}
              rows={2}
              maxLength={500}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
          {errorBox}
          <div className="nl-actions">
            <button className="btn nl-btn" type="submit" disabled={busy} aria-busy={busy}>
              {busy ? "Saving…" : "Match my deals"}
            </button>
            <button
              type="button"
              className="nl-skip"
              onClick={() => {
                track("newsletter_buybox_skipped", { placement });
                setStep("done");
              }}
            >
              Skip for now
            </button>
          </div>
        </form>
      )}

      {step === "done" && (
        <div className="nl-done">
          <H ref={doneRef} tabIndex={-1} className={variant === "full" ? "nl-h display" : "nl-hc"}>
            You&rsquo;re on the list.
          </H>
          <p className="nl-sub">
            Your first issue lands in January. Want deals pulled specifically for your firm before
            then? Book a free 15-minute call and we&rsquo;ll run a custom deal pull for your buy
            box, including a deeper sample.
          </p>
          <a
            className="btn nl-btn"
            href={`/book-a-call?source=newsletter-${placement}`}
            onClick={() => track("cta_clicked", { location: `newsletter-${placement}`, label: "Book 15 minutes" })}
          >
            Book 15 minutes &rarr;
          </a>
        </div>
      )}
    </div>
  );
}
