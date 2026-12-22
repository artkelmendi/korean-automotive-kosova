"use client";
import { useEffect, useRef, useState } from "react";
import { LOCATIONS } from "@/lib/data";
import type { Dict } from "@/lib/i18n";
import { gsap, useGSAP, MOTION } from "@/lib/gsap";
import { stretchHeading } from "@/lib/motion";
import { Icon } from "./bits";

/** Mon–Sat 09:00–19:00. Kosovo and Berlin share the same clock. */
function isOpen(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", weekday: "short", hour: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const get = (k: string) => parts.find((p) => p.type === k)?.value ?? "";
  const h = Number(get("hour"));
  return get("weekday") !== "Sun" && h >= 9 && h < 19;
}

export default function Locations({ t }: { t: Dict }) {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<boolean | null>(null);
  useEffect(() => {
    const check = () => setOpen(isOpen());
    const first = window.setTimeout(check, 0);
    const id = window.setInterval(check, 60_000);
    return () => { window.clearTimeout(first); window.clearInterval(id); };
  }, []);

  useGSAP(() => {
    gsap.matchMedia().add(MOTION, () => {
      stretchHeading(root.current!.querySelector("h2")!);
      gsap.utils.toArray<HTMLElement>(".place").forEach((el) => {
        gsap.from(el.children, { x: 120, autoAlpha: 0, duration: 1, ease: "expo.out", stagger: 0.07, clearProps: "all", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
      });
    });
  }, { scope: root });

  return (
    <section className="places" id="places" ref={root}>
      <div className="places-h">
        <h2>{t.places.h}</h2>
        <p><span className="num">{t.places.hours}</span>{open !== null && <span className="status" data-open={open}>{open ? t.places.open : t.places.closed}</span>}</p>
      </div>
      {LOCATIONS.map((l) => (
        <div className="place" key={l.city}>
          <h3>{l.city}</h3>
          <address>{l.address}{l.note && <small>{t.places.pump}</small>}</address>
          <a className="plate num" href={l.href}><Icon name="phone" />{l.phone}</a>
          <a className="plate" href={l.map} target="_blank" rel="noreferrer" aria-label={`${t.places.map}: ${l.city}`}><Icon name="map" />{t.places.map}</a>
        </div>
      ))}
    </section>
  );
}
