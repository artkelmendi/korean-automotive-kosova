"use client";
import Image from "next/image";
import { useRef } from "react";
import { BASE, CARS, INSTAGRAM_DM } from "@/lib/data";
import type { Dict } from "@/lib/i18n";
import { gsap, useGSAP, MOTION } from "@/lib/gsap";
import { stretchHeading } from "@/lib/motion";
import { Icon } from "./bits";

/** Reference models only: no prices, mileage or availability. Rows of two, three, then four. */
export default function Catalogue({ t }: { t: Dict }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION, () => {
      stretchHeading(root.current!.querySelector("h2")!);
      gsap.utils.toArray<HTMLElement>(".bay").forEach((el) => {
        const col = Math.round((el.offsetLeft / root.current!.clientWidth) * 4);
        // The bay light comes on, then the car rolls into it
        gsap.timeline({ delay: col * 0.07, scrollTrigger: { trigger: el, start: "top 82%", once: true } })
          .from(el.querySelector(".lamp"), { autoAlpha: 0, duration: 1.1, ease: "power2.out" }, 0)
          .from(el.querySelector("img"), { xPercent: 26, autoAlpha: 0, duration: 1.3, ease: "expo.out" }, 0.1)
          .from(el.querySelector("h3"), { y: 24, autoAlpha: 0, duration: 0.8, ease: "expo.out" }, 0.35);
      });
    });
  }, { scope: root });

  return (
    <section className="cat" id="cars" ref={root}>
      <div className="cat-h">
        <h2>{t.cars.h}</h2>
        <p>{t.cars.note}</p>
      </div>
      <ul className="bays">
        {CARS.map((c, i) => (
          <li className="bay" key={c.id}>
            <i className="lamp" />
            <Image src={`${BASE}/cars/${c.id}${i < 2 ? "" : "-sm"}.webp`} alt={`${c.make} ${c.model}`} width={1500} height={860} />
            <h3><span>{c.make}</span> {c.model}</h3>
          </li>
        ))}
      </ul>
      <div className="cat-f">
        <p>{t.cars.ask}</p>
        <a className="plate solid" href={INSTAGRAM_DM} target="_blank" rel="noreferrer"><Icon name="chat" />{t.end.dm}</a>
      </div>
    </section>
  );
}
