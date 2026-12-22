"use client";
import { useEffect, useRef } from "react";
import type { Dict } from "@/lib/i18n";
import { gsap, useGSAP, ScrollTrigger, MOTION } from "@/lib/gsap";
import type { JourneyScene } from "./journey-scene";

/** Scroll progress at which each step hands over to the next. */
const CUTS = [0.16, 0.36, 0.68, 0.85];

export default function Journey({ t }: { t: Dict }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const day = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const scene = useRef<JourneyScene | null>(null);

  // Three.js is only fetched once the visitor gets close to this section
  useEffect(() => {
    let dead = false;
    const calm = !window.matchMedia(MOTION).matches;
    const near = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      const { JourneyScene } = await import("./journey-scene");
      if (dead || !canvas.current) return;
      try {
        scene.current = new JourneyScene(canvas.current, calm);
        scene.current.setProgress(progress.current, true);
      } catch {
        canvas.current.style.display = "none"; // no WebGL: the painted horizon behind it stays
      }
    }, { rootMargin: "150% 0px" });
    near.observe(root.current!);
    const live = new IntersectionObserver(([e]) => scene.current?.setActive(e.isIntersecting));
    live.observe(root.current!);
    return () => { dead = true; near.disconnect(); live.disconnect(); scene.current?.dispose(); scene.current = null; };
  }, []);

  useGSAP(() => {
    const steps = gsap.utils.toArray<HTMLElement>(".steps li");
    let current = 0;
    const show = (n: number) => {
      if (n === current) return;
      const dir = n > current ? 1 : -1;
      gsap.to(steps[current], { autoAlpha: 0, y: -30 * dir, duration: 0.25, ease: "power2.in", overwrite: true });
      gsap.fromTo(steps[n], { autoAlpha: 0, y: 44 * dir }, { autoAlpha: 1, y: 0, duration: 0.7, delay: 0.18, ease: "expo.out", overwrite: true });
      current = n;
    };
    const bar = root.current!.querySelector(".bar i");
    const title = root.current!.querySelector("h2");
    ScrollTrigger.create({
      trigger: root.current, start: "top top", end: "bottom bottom",
      onUpdate: ({ progress: p }) => {
        progress.current = p;
        scene.current?.setProgress(p);
        show(CUTS.filter((c) => p >= c).length);
        const sea = gsap.utils.clamp(0, 1, (p - 0.1) / 0.58);
        gsap.set(bar, { scaleX: p < 0.85 ? sea * 0.82 : 0.82 + ((p - 0.85) / 0.15) * 0.18 });
        day.current!.textContent = sea === 1 ? "35–45" : String(Math.round(sea * 35));
        day.current!.parentElement!.dataset.range = String(sea === 1);
        const h = gsap.utils.clamp(0, 1, (p - 0.05) / 0.07);
        gsap.set(title, { autoAlpha: 1 - h, y: -70 * h });
      },
    });
  }, { scope: root, dependencies: [t], revertOnUpdate: true });

  return (
    <section className="journey" id="journey" ref={root}>
      <div className="view">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="shade" />
        <h2>{t.journey.h}</h2>
        <ol className="steps">
          {t.journey.s.map(([h, d]) => <li key={h}><h3>{h}</h3><p>{d}</p></li>)}
        </ol>
        <div className="day num" aria-hidden="true"><span>{t.journey.day}</span><b ref={day}>0</b></div>
        <div className="route">
          <div className="bar"><i /></div>
          <ol>{t.journey.route.map((r) => <li key={r}>{r}</li>)}</ol>
        </div>
      </div>
    </section>
  );
}
