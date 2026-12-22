"use client";
import { useRef } from "react";
import { MAIN_PHONE } from "@/lib/data";
import type { Dict } from "@/lib/i18n";
import { gsap, useGSAP, MOTION } from "@/lib/gsap";
import { Icon } from "./bits";
import CarStage from "./CarStage";
import { carState, type CarState } from "./car-state";

export default function Hero({ t }: { t: Dict }) {
  const root = useRef<HTMLElement>(null);
  const state = useRef<CarState>(carState({ dist: 9.4, lookY: 1.06, pitch: 0.11 }));
  const reveal = useRef<gsap.core.Timeline | null>(null);

  useGSAP((_, contextSafe) => {
    const s = state.current;
    gsap.matchMedia().add(MOTION, () => {
      gsap.timeline({ delay: 0.95 })
        .from("h1 span", { xPercent: (n) => (n ? 40 : -40), fontStretch: "62%", duration: 1.4, ease: "expo.out", stagger: 0.08 }, 0)
        .from(".hero-l > *, .hero-r > *", { y: 34, autoAlpha: 0, duration: 0.8, ease: "power3.out", stagger: 0.06 }, 0.5);
      // Dark room: the light bar wakes up, then the softboxes, while the car turns towards us
      Object.assign(s, { light: 0, head: 0, yaw: -0.35, dist: 8, sweep: -1.5 });
      reveal.current = gsap.timeline({ paused: true, delay: 0.9 })
        .to(s, { head: 1, duration: 0.09, repeat: 3, yoyo: true, ease: "none" })
        .to(s, { head: 1, duration: 0.5, ease: "power2.out" })
        .to(s, { light: 1, duration: 2.2, ease: "power2.inOut" }, 0.5)
        .to(s, { yaw: 0.72, dist: 9.4, sweep: 0, duration: 3.2, ease: "expo.out" }, 0.5)
        .add(() => { gsap.to(s, { sweep: 0.9, duration: 9, ease: "sine.inOut", yoyo: true, repeat: -1 }); });
      gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 } })
        .to(s, { pitch: 0.42, lookY: 0.7, ease: "none" }, 0)
        .to("h1 span:first-child", { x: "-9vw", ease: "none" }, 0)
        .to("h1 span:last-child", { x: "9vw", ease: "none" }, 0);
    });
    // Drag to walk around the car
    const stage = root.current!.querySelector<HTMLElement>(".stage")!;
    let from: number | null = null, yaw = 0;
    const down = contextSafe!((e: PointerEvent) => { reveal.current?.progress(1); from = e.clientX; yaw = s.yaw; stage.setPointerCapture(e.pointerId); });
    const move = contextSafe!((e: PointerEvent) => { if (from !== null) gsap.to(s, { yaw: yaw + (e.clientX - from) * 0.006, duration: 0.6, ease: "power3.out", overwrite: "auto" }); });
    const up = () => { from = null; };
    stage.addEventListener("pointerdown", down); stage.addEventListener("pointermove", move); stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up);
    return () => { stage.removeEventListener("pointerdown", down); stage.removeEventListener("pointermove", move); stage.removeEventListener("pointerup", up); stage.removeEventListener("pointercancel", up); };
  }, { scope: root });

  return (
    <section className="hero" ref={root}>
      <h1><span>{t.hero.l1} </span><span>{t.hero.l2}</span></h1>
      <div className="stage"><CarStage state={state} onReady={() => reveal.current?.play()} /></div>
      <div className="hero-l"><p>{t.hero.lead}</p></div>
      <div className="hero-r">
        <a className="plate" href="#check">{t.hero.cta}<Icon name="down" /></a>
        <a className="plate solid num" href={MAIN_PHONE.href}><Icon name="phone" />{MAIN_PHONE.label}</a>
      </div>
    </section>
  );
}
