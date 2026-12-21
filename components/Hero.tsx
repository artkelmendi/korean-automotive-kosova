"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { BASE, CARS, HERO_IDS, MAIN_PHONE, fmt } from "@/lib/data";
import type { Dict } from "@/lib/i18n";
import { gsap, useGSAP, MOTION } from "@/lib/gsap";
import { Icon, Odometer } from "./bits";

const SHOW = HERO_IDS.map((id) => CARS.find((c) => c.id === id)!);
const HOLD = 6500;

export default function Hero({ t }: { t: Dict }) {
  const root = useRef<HTMLElement>(null);
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const shown = useRef(0);
  const busy = useRef<gsap.core.Timeline | null>(null);
  const spin = useRef(0);
  const car = SHOW[i];

  const { contextSafe } = useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      gsap.timeline({ delay: 0.95 })
        .from(".rig-0", { xPercent: 95, yPercent: -20, scale: 0.55, duration: 1.5, ease: "expo.out" })
        .from("h1 span", { xPercent: (n) => (n ? 40 : -40), fontStretch: "62%", duration: 1.3, ease: "expo.out", stagger: 0.08 }, 0)
        .from(".spinner", { rotation: -150, duration: 2, ease: "expo.out", transformOrigin: "50% 50%" }, 0)
        .from(".hero-l > *, .hero-r > *", { y: 34, autoAlpha: 0, duration: 0.8, ease: "power3.out", stagger: 0.05 }, 0.45);
      // Leaving the hero, the car drives off towards the viewer
      gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 } })
        .to(".drive", { xPercent: -34, yPercent: 24, scale: 1.35, ease: "none" }, 0)
        .to("h1 span:first-child", { x: "-9vw", ease: "none" }, 0)
        .to("h1 span:last-child", { x: "9vw", ease: "none" }, 0)
        .to(".table", { yPercent: 18, ease: "none" }, 0);
    });
  }, { scope: root });

  const go = useCallback((next: number, dir: 1 | -1) => {
    setI((next + SHOW.length) % SHOW.length);
    spin.current += dir * 72;
  }, []);

  // Swap cars whenever the index changes
  useEffect(() => {
    const from = shown.current;
    if (from === i || !root.current) return;
    shown.current = i;
    const q = gsap.utils.selector(root);
    const out = q(`.rig-${from}`), inn = q(`.rig-${i}`), wipe = q(".wipe")[0], bg = q(".bg")[0];
    contextSafe(() => {
      busy.current?.progress(1);
      wipe.dataset.wall = SHOW[i].wall;
      const settle = () => { bg.dataset.wall = SHOW[i].wall; gsap.set(wipe, { "--x": "145%" }); };
      if (!window.matchMedia(MOTION).matches) {
        gsap.set(out, { autoAlpha: 0 }); gsap.set(inn, { autoAlpha: 1 }); settle();
        return;
      }
      busy.current = gsap.timeline()
        .to(out, { xPercent: -115, yPercent: 26, scale: 1.4, duration: 0.75, ease: "power3.in" }, 0)
        .set(out, { autoAlpha: 0, xPercent: 0, yPercent: 0, scale: 1 })
        .fromTo(wipe, { "--x": "145%" }, { "--x": "-2%", duration: 0.95, ease: "power3.inOut" }, 0.18)
        .set(inn, { autoAlpha: 1 }, 0.5)
        .fromTo(inn, { xPercent: 105, yPercent: -22, scale: 0.55 }, { xPercent: 0, yPercent: 0, scale: 1, duration: 1.25, ease: "expo.out", immediateRender: false }, 0.5)
        // brakes: the body dips, then settles
        .fromTo(inn, { rotation: 0 }, { rotation: -0.7, duration: 0.22, ease: "power2.out", yoyo: true, repeat: 1, transformOrigin: "30% 85%", immediateRender: false }, 0.95)
        .to(q(".spinner"), { rotation: spin.current, duration: 1.6, ease: "power3.inOut", transformOrigin: "50% 50%" }, 0.1)
        .add(settle, 1.15);
    })();
  }, [i, contextSafe]);

  useEffect(() => {
    if (!auto || !window.matchMedia(MOTION).matches) return;
    const id = window.setInterval(() => {
      if (!document.hidden && window.scrollY < window.innerHeight * 0.4) go(i + 1, 1);
    }, HOLD);
    return () => window.clearInterval(id);
  }, [i, auto, go]);

  return (
    <section className="hero" ref={root} data-wall={car.wall} aria-label={`${t.hero.l1} ${t.hero.l2}`}>
      <div className="bg" data-wall={SHOW[0].wall} />
      <div className="wipe" data-wall={SHOW[1].wall} />
      <div className="light" />
      <h1><span>{t.hero.l1} </span><span>{t.hero.l2}</span></h1>
      <div className="table" aria-hidden="true"><div>
        <svg viewBox="0 0 1000 1000" fill="none" stroke="currentColor">
          <g className="spinner">
            <circle cx="500" cy="500" r="492" strokeWidth="3" opacity="0.55" />
            <circle cx="500" cy="500" r="462" strokeWidth="26" strokeDasharray="3 13.128" opacity="0.7" />
            <circle cx="500" cy="500" r="430" strokeWidth="2" opacity="0.4" />
            <path d="M500 88v44M500 868v44M88 500h44M868 500h44" strokeWidth="8" />
          </g>
        </svg>
      </div></div>
      <div className="stage drive">
        {SHOW.map((c, n) => (
          <div className={`rig rig-${n}`} key={c.id} aria-hidden={n !== i}>
            <Image src={`${BASE}/cars/${c.id}.webp`} alt={`${c.make} ${c.model}`} width={1500} height={860} sizes="(max-width: 820px) 122vw, 63vw" preload={n === 0} loading={n === 0 ? undefined : "eager"} fetchPriority={n === 0 ? "high" : "low"} />
          </div>
        ))}
      </div>
      <div className="hero-l">
        <p>{t.hero.lead}</p>
        <a className="plate" href="#stock">{t.hero.cta}<Icon name="down" /></a>
      </div>
      <div className="hero-r">
        <div className="name">{car.make} {car.model}</div>
        <div className="price wide"><Odometer value={car.price} /></div>
        <div className="spec num">{t.hero.toDurres}, {fmt(car.km)} km, {car.date}</div>
        <div className="ctrl">
          <button className="plate" aria-label={auto ? t.hero.pause : t.hero.play} onClick={() => setAuto(!auto)}><Icon name={auto ? "pause" : "play"} /></button>
          <button className="plate" aria-label={t.hero.prev} onClick={() => { setAuto(false); go(i - 1, -1); }}><Icon name="left" /></button>
          <button className="plate" aria-label={t.hero.next} onClick={() => { setAuto(false); go(i + 1, 1); }}><Icon name="right" /></button>
        </div>
      </div>
      <a className="sr" href={MAIN_PHONE.href}>{t.nav.call} {MAIN_PHONE.label}</a>
    </section>
  );
}
