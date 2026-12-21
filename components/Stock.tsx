"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { BASE, CARS, INSTAGRAM, fmt, type Car } from "@/lib/data";
import type { Dict } from "@/lib/i18n";
import { gsap, useGSAP, Flip, ScrollTrigger, MOTION } from "@/lib/gsap";
import { stretchHeading } from "@/lib/motion";

const TESTS = {
  all: () => true,
  low: (c: Car) => c.price <= 10000,
  mid: (c: Car) => c.price > 10000 && c.price <= 20000,
  high: (c: Car) => c.price > 80000,
};
type Key = keyof typeof TESTS;
/** Column spans per result count, so every filter fills its rows. */
const SPANS: Record<number, number[]> = { 9: [7, 5, 4, 4, 4, 5, 7, 7, 5], 4: [7, 5, 5, 7], 3: [4, 4, 4], 2: [6, 6] };

export default function Stock({ t }: { t: Dict }) {
  const root = useRef<HTMLElement>(null);
  const [key, setKey] = useState<Key>("all");
  const list = CARS.filter(TESTS[key]);
  const spans = SPANS[list.length] ?? [];
  const reveals = useRef<gsap.core.Timeline[]>([]);

  const { contextSafe } = useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      stretchHeading(root.current!.querySelector("h2")!);
      reveals.current = gsap.utils.toArray<HTMLElement>(".car").map((el) =>
        gsap.timeline({ scrollTrigger: { trigger: el, start: "top 88%", once: true } })
          .from(el.querySelector(".panel"), { clipPath: "polygon(100% 0, 100% 0, 100% 100%, 100% 100%)", duration: 1, ease: "expo.out" })
          .from(el.querySelector(".in"), { xPercent: 70, yPercent: -14, scale: 0.6, autoAlpha: 0, duration: 1.3, ease: "expo.out" }, 0.08));
    });
  }, { scope: root });

  const filter = (k: Key) => {
    if (k === key) return;
    if (!window.matchMedia(MOTION).matches) { setKey(k); return; }
    contextSafe(() => {
      // Filtering reorders the page, so any reveal still waiting for its scroll position finishes now
      reveals.current.forEach((tl) => { tl.scrollTrigger?.kill(); tl.progress(1); });
      reveals.current = [];
      const state = Flip.getState(".car", { props: "opacity" });
      flushSync(() => setKey(k));
      Flip.from(state, {
        targets: ".car", duration: 0.8, ease: "expo.inOut", absolute: true, nested: true,
        onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, x: 140 }, { autoAlpha: 1, x: 0, duration: 0.7, delay: 0.25, ease: "power3.out", stagger: 0.05 }),
        onComplete: () => ScrollTrigger.refresh(),
      });
    })();
  };

  return (
    <section className="stock" id="stock" ref={root}>
      <div className="stock-h">
        <h2>{t.stock.h}</h2>
        <div>
          <p>{t.stock.note}</p>
          <div className="filters" role="group" aria-label={t.stock.filter}>
            {(Object.keys(TESTS) as Key[]).map((k) => (
              <button key={k} aria-pressed={k === key} onClick={() => filter(k)}>
                {t.stock.f[k]}<sup>{CARS.filter(TESTS[k]).length}</sup>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="grid">
        {list.map((c, n) => (
          <a className="car" key={c.id} data-flip-id={c.id} data-wall={c.wall} href={c.post} target="_blank" rel="noreferrer" title={t.stock.open} style={{ "--span": spans[n] ?? 4 } as React.CSSProperties}>
            <div className="panel" />
            <h3 className="t">{c.make} {c.model}</h3>
            <div className="pic"><div className="in">
              <Image src={`${BASE}/cars/${c.id}.webp`} alt="" width={1500} height={860} sizes="(max-width: 820px) 104vw, 45vw" />
            </div></div>
            <div className="b num">
              <strong>{fmt(c.price)} €</strong>
              <span>{fmt(c.km)} km<br />{c.date}</span>
            </div>
          </a>
        ))}
      </div>
      <div className="stock-f">
        <p>{t.stock.more}</p>
        <a className="plate" href={INSTAGRAM} target="_blank" rel="noreferrer">{t.stock.moreLink}</a>
      </div>
    </section>
  );
}
