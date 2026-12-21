"use client";
import { useEffect, useState } from "react";
import { INSTAGRAM, PROMO_END } from "@/lib/data";
import type { Dict } from "@/lib/i18n";
import { ScrollTrigger } from "@/lib/gsap";

/** Runs until the campaign's published end date, then removes itself. */
export default function Promo({ t }: { t: Dict }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const id = window.setTimeout(() => setLeft(Math.ceil((Date.parse(PROMO_END) - Date.now()) / 864e5)), 0);
    return () => window.clearTimeout(id);
  }, []);
  useEffect(() => { ScrollTrigger.refresh(); }, [left]);
  if (left !== null && left <= 0) return null;
  return (
    <aside className="promo">
      <a href={INSTAGRAM} target="_blank" rel="noreferrer">
        <strong>{t.promo.a} <em>{t.promo.b}</em></strong>
        <span>{left !== null && <>{t.promo.days(left)}. </>}<u>{t.promo.link}</u></span>
      </a>
    </aside>
  );
}
