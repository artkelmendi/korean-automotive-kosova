"use client";
import { useRef } from "react";
import { INSTAGRAM, INSTAGRAM_DM, MAIN_PHONE } from "@/lib/data";
import type { Dict } from "@/lib/i18n";
import { gsap, useGSAP, MOTION } from "@/lib/gsap";
import { Icon, KMark } from "./bits";

export default function End({ t }: { t: Dict }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION, () => {
      gsap.from("h2 span", { xPercent: (n) => (n ? 45 : -45), fontStretch: "62%", ease: "none", stagger: 0.08, scrollTrigger: { trigger: "h2", start: "top 100%", end: "top 45%", scrub: 0.5 } });
      gsap.fromTo(".bigk .k", { drawSVG: "0%" }, { drawSVG: "100%", ease: "none", stagger: 0.15, scrollTrigger: { trigger: root.current, start: "top 80%", end: "bottom bottom", scrub: 0.6 } });
    });
  }, { scope: root });
  return (
    <footer className="end" ref={root}>
      <KMark className="bigk" />
      <h2><span>{t.end.h1} </span><span>{t.end.h2}</span></h2>
      <a className="tel num" href={MAIN_PHONE.href}>{MAIN_PHONE.label}</a>
      <div className="end-f">
        <p>© 2026 Korean Automotive Kosova LLC</p>
        <div>
          <a className="plate" href={INSTAGRAM} target="_blank" rel="noreferrer">Instagram</a>
          <a className="plate solid" href={INSTAGRAM_DM} target="_blank" rel="noreferrer"><Icon name="chat" />{t.end.dm}</a>
        </div>
      </div>
    </footer>
  );
}
