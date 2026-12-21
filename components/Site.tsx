"use client";
import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { DICT, type Lang } from "@/lib/i18n";
import { MAIN_PHONE } from "@/lib/data";
import { gsap, ScrollTrigger, useGSAP, MOTION } from "@/lib/gsap";
import { Icon, KMark } from "./bits";
import Hero from "./Hero";
import Promo from "./Promo";
import Stock from "./Stock";
import Journey from "./Journey";
import Inspection from "./Inspection";
import Price from "./Price";
import Locations from "./Locations";
import End from "./End";

export default function Site() {
  const [lang, setLang] = useState<Lang>("sq");
  const t = DICT[lang];
  const intro = useRef<HTMLDivElement>(null);
  const lenis = useRef<Lenis | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
    ScrollTrigger.refresh();
  }, [lang]);

  // Smooth scrolling, driven by GSAP's ticker so ScrollTrigger never lags behind it
  useEffect(() => {
    if (!window.matchMedia(MOTION).matches) return;
    const l = new Lenis({ lerp: 0.12, anchors: true });
    lenis.current = l;
    l.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => l.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); l.destroy(); lenis.current = null; };
  }, []);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      gsap.timeline()
        .set(".intro", { animation: "none" })
        .fromTo(".intro .k", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.6, stagger: 0.1, ease: "power2.inOut" })
        .to(".intro svg", { scale: 1.5, autoAlpha: 0, duration: 0.35, ease: "power2.in" }, "+=0.1")
        .to(".intro i:nth-child(1)", { xPercent: -60, yPercent: -105, duration: 0.9, ease: "expo.inOut" }, "<0.05")
        .to(".intro i:nth-child(2)", { xPercent: 60, yPercent: 105, duration: 0.9, ease: "expo.inOut" }, "<")
        .set(".intro", { display: "none" });
    });
    // Late images and fonts can move trigger positions
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);
    return () => window.removeEventListener("load", refresh);
  }, { scope: intro });

  return (
    <>
      <div ref={intro}>
        <div className="intro" aria-hidden="true"><i /><i /><KMark /></div>
      </div>
      <nav className="nav" aria-label={t.nav.menu}>
        <a className="plate brand" href="#top" aria-label="Korean Automotive Kosova">
          <KMark /><span>Korean Automotive<br />Kosova</span>
        </a>
        <div className="nav-r">
          <div className="plate links">
            <a href="#stock">{t.nav.stock}</a>
            <a href="#journey">{t.nav.journey}</a>
            <a href="#price">{t.nav.price}</a>
            <a href="#places">{t.nav.places}</a>
            <button className="lang" lang={lang === "sq" ? "en" : "sq"} onClick={() => setLang(lang === "sq" ? "en" : "sq")} aria-label={lang === "sq" ? "Switch to English" : "Kalo në shqip"}>
              {lang === "sq" ? "EN" : "SQ"}
            </button>
          </div>
          <a className="plate" href={MAIN_PHONE.href}><Icon name="phone" />{t.nav.call}</a>
        </div>
      </nav>
      <main id="top">
        <Hero t={t} />
        <Promo t={t} />
        <Stock t={t} />
        <Journey t={t} />
        <Inspection t={t} />
        <Price t={t} />
        <Locations t={t} />
      </main>
      <End t={t} />
    </>
  );
}
