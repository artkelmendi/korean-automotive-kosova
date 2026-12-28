"use client";
import { useRef } from "react";
import { INSTAGRAM, INSTAGRAM_DM, MAIN_PHONE } from "@/lib/data";
import type { Dict } from "@/lib/i18n";
import { gsap, useGSAP, MOTION } from "@/lib/gsap";
import { Icon, KMark } from "./bits";
import DevartLine from "./DevartLine";

export default function End({ t }: { t: Dict }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION, () => {
      // Plays once when the footer appears. Not tied to scroll distance: the page may end before a scrub does.
      gsap.from("h2 span", { yPercent: 45, autoAlpha: 0, fontStretch: "75%", duration: 1.2, ease: "expo.out", stagger: 0.14, scrollTrigger: { trigger: root.current, start: "clamp(top 78%)", once: true } });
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
      <div style={{ marginTop: 20, fontSize: 15, position: "relative" }}><DevartLine heart="#ff4d4d" /></div>
    </footer>
  );
}
