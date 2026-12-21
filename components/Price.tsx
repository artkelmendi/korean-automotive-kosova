"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { BASE, CARS, INSTAGRAM_DM, KOSOVO_LEG } from "@/lib/data";
import type { Dict } from "@/lib/i18n";
import { gsap, useGSAP, SplitText, MOTION } from "@/lib/gsap";
import { Icon, Odometer } from "./bits";

export default function Price({ t }: { t: Dict }) {
  const root = useRef<HTMLElement>(null);
  const [i, setI] = useState(2);
  const prev = useRef(2);
  const car = CARS[i];

  const { contextSafe } = useGSAP(() => {
    gsap.matchMedia().add(MOTION, () => {
      SplitText.create("h2", {
        type: "words,lines", mask: "lines", linesClass: "ln", autoSplit: true,
        onSplit: (s) => gsap.from(s.words, { yPercent: 110, duration: 1, ease: "expo.out", stagger: 0.05, scrollTrigger: { trigger: "h2", start: "top 82%" } }),
      });
      gsap.from(".calc .pic", { xPercent: 60, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: ".calc", start: "top 75%" } });
    });
  }, { scope: root, dependencies: [t], revertOnUpdate: true });

  useEffect(() => {
    if (prev.current === i) return;
    const dir = i > prev.current ? 1 : -1;
    prev.current = i;
    contextSafe(() => {
      if (!window.matchMedia(MOTION).matches) return;
      gsap.fromTo(".calc .pic img", { xPercent: 60 * dir, yPercent: -8 * dir, scale: dir > 0 ? 0.75 : 1.15, autoAlpha: 0 }, { xPercent: 0, yPercent: 0, scale: 1, autoAlpha: 1, duration: 0.95, ease: "expo.out", overwrite: true });
    })();
  }, [i, contextSafe]);

  return (
    <section className="price-s" id="price" ref={root}>
      <h2 key={t.price.h}>{t.price.h}</h2>
      <div className="calc">
        <div className="pic">
          <Image key={car.id} src={`${BASE}/cars/${car.id}.webp`} alt={`${car.make} ${car.model}`} width={1500} height={860} sizes="(max-width: 820px) 110vw, 50vw" />
        </div>
        <div>
          <dl className="sum" aria-live="polite">
            <div><dt>{t.price.a}</dt><dd><Odometer value={car.price} /></dd></div>
            <div><dt>{t.price.b}</dt><dd><Odometer value={KOSOVO_LEG} /></dd></div>
            <div className="tot"><dt>{t.price.c}</dt><dd><Odometer value={car.price + KOSOVO_LEG} /></dd></div>
          </dl>
          <div className="calc-f">
            <a className="plate" href={INSTAGRAM_DM} target="_blank" rel="noreferrer"><Icon name="chat" />{t.price.ask}</a>
            <p>{t.price.note}</p>
          </div>
        </div>
      </div>
      <div className="pick" role="group" aria-label={t.price.pick}>
        {CARS.map((c, n) => (
          <button key={c.id} aria-pressed={n === i} onClick={() => setI(n)}>
            <Image src={`${BASE}/cars/${c.id}-sm.webp`} alt="" width={760} height={436} sizes="160px" />
            {c.make} {c.model.split(" ")[0] === "Continental" ? "GT" : c.model.split(" ")[0]}
          </button>
        ))}
      </div>
    </section>
  );
}
