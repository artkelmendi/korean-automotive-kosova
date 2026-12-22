"use client";
import { useRef } from "react";
import type { Dict } from "@/lib/i18n";
import { gsap, useGSAP, SplitText, ScrollTrigger, MOTION } from "@/lib/gsap";
import CarStage from "./CarStage";
import { carState, type CarState } from "./car-state";

/** The scan turns a measured drawing into the finished car, then the camera walks round it. */
export default function Inspection({ t }: { t: Dict }) {
  const root = useRef<HTMLElement>(null);
  const state = useRef<CarState>(carState({ yaw: 1.05, pitch: 0.2, dist: 9.6, lookY: 0.5, shift: 0.1, scan: 0 }));

  useGSAP(() => {
    const s = state.current;
    const steps = gsap.utils.toArray<HTMLElement>(".steps li");
    let cur = 0;
    ScrollTrigger.create({
      trigger: root.current, start: "top top", end: "bottom bottom",
      onUpdate: ({ progress: p }) => {
        const n = Math.min(steps.length - 1, Math.floor(p * steps.length));
        if (n === cur) return;
        const d = n > cur ? 1 : -1;
        gsap.to(steps[cur], { autoAlpha: 0, y: -30 * d, duration: 0.25, ease: "power2.in", overwrite: true });
        gsap.fromTo(steps[n], { autoAlpha: 0, y: 44 * d }, { autoAlpha: 1, y: 0, duration: 0.7, delay: 0.18, ease: "expo.out", overwrite: true });
        cur = n;
      },
    });
    const wide = window.innerWidth > 820;
    s.shift = wide ? 0.1 : 0;
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      SplitText.create("h2", { type: "words,lines", mask: "lines", linesClass: "ln", autoSplit: true, onSplit: (x) => gsap.from(x.words, { yPercent: 110, duration: 1, ease: "expo.out", stagger: 0.05, scrollTrigger: { trigger: root.current, start: "top 45%" } }) });
      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.current, start: "top 30%", end: "bottom bottom", scrub: 0.6 } })
        .fromTo(s, { scan: 0 }, { scan: 1, duration: 0.42 }, 0)
        .fromTo(s, { yaw: 1.05, pitch: 0.2 }, { yaw: 1.57, pitch: 0.06, duration: 0.45, ease: "sine.inOut" }, 0)
        .to(s, { yaw: 2.55, pitch: 0.16, dist: 8.4, duration: 0.3, ease: "sine.inOut" }, 0.45)
        .to(s, { yaw: 3.0, pitch: 0.5, dist: 10, duration: 0.25, ease: "sine.inOut" }, 0.75)
        .fromTo(s, { sweep: -0.8 }, { sweep: 1.6, duration: 1 }, 0);
    });
    mm.add("(prefers-reduced-motion: reduce)", () => { s.scan = 1; });
  }, { scope: root, dependencies: [t], revertOnUpdate: true });

  return (
    <section className="inspect" id="check" ref={root}>
      <div className="view">
        <CarStage state={state} />
        <h2 key={t.inspect.h}>{t.inspect.h}</h2>
        <ol className="steps">{t.inspect.p.map(([h, d]) => <li key={h}><h3>{h}</h3><p>{d}</p></li>)}</ol>
      </div>
    </section>
  );
}
