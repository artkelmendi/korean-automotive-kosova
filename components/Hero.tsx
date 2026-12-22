"use client";
import { useRef, useState } from "react";
import { MAIN_PHONE } from "@/lib/data";
import type { Dict } from "@/lib/i18n";
import { gsap, useGSAP, MOTION } from "@/lib/gsap";
import { Icon, KMark } from "./bits";
import CarStage from "./CarStage";
import { carState, type CarState } from "./car-state";

/** The opening is the hero itself: the sign draws, switches on, and the car lights up under it. */
export default function Hero({ t }: { t: Dict }) {
  const root = useRef<HTMLElement>(null);
  const state = useRef<CarState>(carState({ dist: 9.4, lookY: 1.3, pitch: 0.11 }));
  const car = useRef<gsap.core.Timeline | null>(null);
  // The 3D scene is built after the logo has drawn, so its setup cannot make the drawing stutter
  const [build, setBuild] = useState(false);

  useGSAP((_, contextSafe) => {
    const s = state.current;
    const narrow = window.innerWidth <= 820;
    if (narrow) s.lookY = 1.75;
    const base = s.lookY;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: reduce)", () => setBuild(true));
    mm.add(MOTION, () => {
      void import("./car-scene");
      const nav = document.querySelector(".nav");
      const waiting = ["h1", ".sign", ".hero-l", ".hero-r", ".stage", nav];
      Object.assign(s, { light: 0, head: 0, yaw: -0.2, dist: 8.6, sweep: -1.5 });
      car.current = gsap.timeline({ paused: true })
        .fromTo(".stage", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.7, ease: "power1.inOut" }, 0)
        .to(s, { head: 1, duration: 0.6, ease: "power2.inOut" }, 0.15)
        .to(s, { light: 1, duration: 1.8, ease: "power2.inOut" }, 0.3)
        .to(s, { yaw: 0.72, dist: 9.4, sweep: 0, duration: 3, ease: "expo.out" }, 0.15)
        .add(() => { gsap.to(s, { sweep: 0.9, duration: 9, ease: "sine.inOut", yoyo: true, repeat: -1 }); });

      const open = gsap.timeline()
        .set(waiting, { animation: "none" })
        .set("h1, .sign", { visibility: "visible" })
        .set(".sign .glow", { opacity: 0 })
        .fromTo(".sign .line .k", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.95, stagger: 0.12, ease: "power3.inOut" }, 0.1)
        .add(() => setBuild(true), 1.3)
        // Switches on like a real light sign
        .to(".sign .glow", { keyframes: { opacity: [0, 0.8, 0.15, 1, 0.5, 1] }, duration: 0.55, ease: "none" }, 1.35)
        .from("h1 b", { x: (n, el: HTMLElement) => (n ? -1 : 1) * (el.parentElement!.offsetWidth + 4), duration: 1.25, ease: "expo.out" }, 1.5)
        .fromTo([nav, ".hero-l", ".hero-r"], { autoAlpha: 0, y: (n) => (n ? 24 : -24) }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.08 }, 1.9);
      // Slow connection or a reload further down the page: do not make anyone wait
      if (performance.now() > 5500 || window.scrollY > 80) open.progress(1);

      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 } })
        .to(s, { pitch: 0.42, lookY: base - 0.4 }, 0)
        .to(".sign", { yPercent: -14 }, 0)
        .to("h1 span:first-child", { x: "-7vw" }, 0)
        .to("h1 span:last-child", { x: "7vw" }, 0);
    });
    // Drag to walk around the car
    const stage = root.current!.querySelector<HTMLElement>(".stage")!;
    let from: number | null = null, yaw = 0;
    const down = contextSafe!((e: PointerEvent) => { car.current?.progress(1); from = e.clientX; yaw = s.yaw; stage.setPointerCapture(e.pointerId); });
    const move = contextSafe!((e: PointerEvent) => { if (from !== null) gsap.to(s, { yaw: yaw + (e.clientX - from) * 0.006, duration: 0.6, ease: "power3.out", overwrite: "auto" }); });
    const up = () => { from = null; };
    stage.addEventListener("pointerdown", down); stage.addEventListener("pointermove", move); stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up);
    return () => { stage.removeEventListener("pointerdown", down); stage.removeEventListener("pointermove", move); stage.removeEventListener("pointerup", up); stage.removeEventListener("pointercancel", up); };
  }, { scope: root });

  return (
    <section className="hero" ref={root}>
      <div className="sign" aria-hidden="true"><KMark className="glow" /><KMark className="line" /></div>
      <h1><span><b>{t.hero.l1} </b></span><span><b>{t.hero.l2}</b></span></h1>
      <div className="stage">{build && <CarStage state={state} onReady={() => car.current?.play()} />}</div>
      <div className="hero-l"><p>{t.hero.lead}</p></div>
      <div className="hero-r">
        <a className="plate" href="#cars">{t.hero.cta}<Icon name="down" /></a>
        <a className="plate solid num" href={MAIN_PHONE.href}><Icon name="phone" />{MAIN_PHONE.label}</a>
      </div>
    </section>
  );
}
