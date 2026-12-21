"use client";
import Image from "next/image";
import { useRef } from "react";
import { BASE, CARS, INSTAGRAM_DM, MAIN_PHONE } from "@/lib/data";
import type { Dict } from "@/lib/i18n";
import { gsap, useGSAP, MOTION } from "@/lib/gsap";
import { Icon } from "./bits";

export default function End({ t }: { t: Dict }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION, () => {
      gsap.from("h2 span", { xPercent: (n) => (n ? 45 : -45), fontStretch: "62%", ease: "none", stagger: 0.08, scrollTrigger: { trigger: "h2", start: "top 100%", end: "top 55%", scrub: 0.5 } });
      // The whole stock drives past, pulled along by the scroll
      gsap.fromTo(".row", { x: () => window.innerWidth * 0.55 }, {
        x: () => -(root.current!.querySelector<HTMLElement>(".row")!.offsetWidth - window.innerWidth * 1.02), ease: "none",
        scrollTrigger: { trigger: ".convoy", start: "top bottom", end: "max", scrub: 0.8, invalidateOnRefresh: true },
      });
    });
  }, { scope: root });

  return (
    <footer className="end" ref={root}>
      <h2><span>{t.end.h1} </span><span>{t.end.h2}</span></h2>
      <div className="convoy" aria-hidden="true">
        <div className="row">
          {CARS.map((c) => <Image key={c.id} src={`${BASE}/cars/${c.id}-sm.webp`} alt="" width={760} height={436} sizes="34vw" />)}
        </div>
      </div>
      <div className="end-c">
        <a className="tel num" href={MAIN_PHONE.href}>{MAIN_PHONE.label}</a>
        <div className="end-f">
          <p>© 2026 Korean Automotive Kosova LLC<br />{t.end.src}</p>
          <a className="plate" href={INSTAGRAM_DM} target="_blank" rel="noreferrer"><Icon name="chat" />{t.end.dm}</a>
        </div>
      </div>
    </footer>
  );
}
