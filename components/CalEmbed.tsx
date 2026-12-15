"use client";

import Cal, { getCalApi } from "@calcom/embed-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const CAL_LINK = "joey-stoddard-iy7cjz/30-minute-exploration-call";
const NAMESPACE = "discovery";

type CalBookingDetail = {
  data?: unknown;
};

function extractBookingDetails(data: unknown): { name?: string; date?: string; uid?: string } {
  if (!data || typeof data !== "object") return {};
  const d = data as Record<string, unknown>;
  const booking = (d.booking ?? d) as Record<string, unknown>;
  const attendees = Array.isArray(d.attendees)
    ? d.attendees
    : Array.isArray(booking.attendees)
    ? booking.attendees
    : [];
  const firstAttendee = (attendees[0] ?? {}) as Record<string, unknown>;

  const name =
    (typeof firstAttendee.name === "string" && firstAttendee.name) ||
    (typeof d.name === "string" && d.name) ||
    undefined;

  const date =
    (typeof booking.startTime === "string" && booking.startTime) ||
    (typeof booking.start === "string" && booking.start) ||
    (typeof d.startTime === "string" && d.startTime) ||
    (typeof d.date === "string" && d.date) ||
    undefined;

  const uid =
    (typeof booking.uid === "string" && booking.uid) ||
    (typeof booking.id === "string" && booking.id) ||
    (typeof d.uid === "string" && d.uid) ||
    undefined;

  return { name, date, uid };
}

/* Booking context from the newsletter: ?deal=<slug>&source=<placement>.
   Cal stores metadata[...] on the booking, and utm_* in its tracking
   fields, so Joey can see which deal or placement the call came from.
   A visitor who signed up gets their email filled in. */
function bookingConfig(): Record<string, string> {
  const cfg: Record<string, string> = { layout: "month_view", theme: "light" };
  if (typeof window === "undefined") return cfg;
  const q = new URLSearchParams(window.location.search);
  const clean = (v: string | null) => (v || "").replace(/[^\w-]/g, "").slice(0, 80);
  const deal = clean(q.get("deal"));
  const source = clean(q.get("source") || q.get("utm_source"));
  if (deal) cfg["metadata[deal]"] = deal;
  if (source) cfg["metadata[source]"] = source;
  if (source) cfg.utm_source = source;
  if (deal) cfg.utm_content = deal;
  if (q.get("utm_campaign")) cfg.utm_campaign = clean(q.get("utm_campaign"));
  try {
    const email = localStorage.getItem("hz_email");
    if (email) cfg.email = email;
  } catch {
    /* storage blocked */
  }
  return cfg;
}

export default function CalEmbed() {
  const router = useRouter();
  const [config, setConfig] = useState<Record<string, string> | null>(null);
  useEffect(() => setConfig(bookingConfig()), []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const cal = await getCalApi({ namespace: NAMESPACE });
      if (cancelled) return;

      // Themed to the site palette. hideEventTypeDetails drops Cal's own
      // left-hand event panel, so what is left is the month and the slots —
      // the same shape the page had before the embed went in.
      const PALETTE = {
        "cal-brand": "#A37F3D",
        "cal-brand-emphasis": "#7D5F2B",
        "cal-brand-text": "#FFFFFF",
        "cal-bg": "#FFFFFF",
        "cal-bg-emphasis": "#F4F6F9",
        "cal-bg-subtle": "#F8FAFC",
        "cal-bg-muted": "#F8FAFC",
        "cal-text": "#0B1B3D",
        "cal-text-emphasis": "#0B1B3D",
        "cal-text-subtle": "#4A5568",
        "cal-text-muted": "#626D80",
        "cal-border": "#DCE2EA",
        "cal-border-subtle": "#E9EEF3",
        "cal-border-emphasis": "#A37F3D",
      };
      cal("ui", {
        theme: "light",
        cssVarsPerTheme: { light: PALETTE, dark: PALETTE },
        hideEventTypeDetails: true,
      });

      cal("on", {
        action: "bookingSuccessful",
        callback: (e: CustomEvent<CalBookingDetail>) => {
          const { name, date, uid } = extractBookingDetails(e?.detail?.data);
          const params = new URLSearchParams();
          if (name) params.set("name", name);
          if (date) params.set("date", date);
          if (uid) params.set("bookingUid", uid);
          const qs = params.toString();
          router.push(qs ? `/thank-you?${qs}` : "/thank-you");
        },
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  // The official embed posts its content height back to the host and resizes
  // itself, so we don't pin a height — that was the source of the clipped
  // form / floating Back-Confirm footer with the raw iframe.
  if (!config) return <div style={{ minHeight: 480 }} aria-busy="true" />;

  return (
    <Cal
      namespace={NAMESPACE}
      calLink={CAL_LINK}
      style={{ width: "100%", height: "auto", overflow: "hidden" }}
      config={config}
    />
  );
}
