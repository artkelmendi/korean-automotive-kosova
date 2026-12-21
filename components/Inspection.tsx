"use client";
import Image from "next/image";
import { useRef } from "react";
import { BASE } from "@/lib/data";
import type { Dict } from "@/lib/i18n";
import { gsap, useGSAP, SplitText, MOTION } from "@/lib/gsap";

/** Callouts on the X7, in % of the image box: label foot at `y`, leader line down to `to`. */
const PINS = [
  { x: 13, y: 20, to: 47 },
  { x: 36, y: 8, to: 33 },
  { x: 60, y: 10, to: 41 },
  { x: 85, y: 16, to: 43 },
];

export default function Inspection({ t }: { t: Dict }) {
  const root = useRef<HTMLElement>(null);

  useGSAP((_, contextSafe) => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      SplitText.create("h2", {
        type: "words,lines", mask: "lines", linesClass: "ln", autoSplit: true,
        onSplit: (s) => gsap.from(s.words, { yPercent: 110, rotation: 4, duration: 1, ease: "expo.out", stagger: 0.05, scrollTrigger: { trigger: root.current, start: "top 45%" } }),
      });
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 25%", end: "bottom bottom", scrub: 0.5 } })
        .fromTo(".scan", { "--b": "0%" }, { "--b": "100%", duration: 1, ease: "none" }, 0);
      gsap.utils.toArray<HTMLElement>(".pin").forEach((el, n) => {
        tl.from(el, { autoAlpha: 0, y: 26, duration: 0.08, ease: "power2.out" }, PINS[n].x / 100)
          .from(el.querySelectorAll("i.v"), { scaleY: 0, transformOrigin: "50% 0", duration: 0.08, ease: "power2.out" }, PINS[n].x / 100 + 0.03);
      });
      tl.to(".beam", { autoAlpha: 0, duration: 0.04 }, 0.98).to({}, { duration: 0.14 });
    });
    mm.add("(prefers-reduced-motion: reduce)", () => { gsap.set(".scan", { "--b": "100%" }); gsap.set(".beam", { autoAlpha: 0 }); });

    // X-ray lens under the cursor
    const scan = root.current!.querySelector<HTMLElement>(".scan")!;
    const lx = gsap.quickTo(scan, "--lx", { duration: 0.35, ease: "power3" });
    const ly = gsap.quickTo(scan, "--ly", { duration: 0.35, ease: "power3" });
    const move = contextSafe!((e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = scan.getBoundingClientRect();
      lx(((e.clientX - r.left) / r.width) * 100); ly(((e.clientY - r.top) / r.height) * 100);
    });
    const size = (px: number) => contextSafe!((e: PointerEvent) => { if (e.pointerType !== "touch") gsap.to(scan, { "--lr": `${px}px`, duration: 0.6, ease: "expo.out" }); });
    const on = size(135), off = size(0);
    scan.addEventListener("pointermove", move); scan.addEventListener("pointerenter", on); scan.addEventListener("pointerleave", off);
    return () => { scan.removeEventListener("pointermove", move); scan.removeEventListener("pointerenter", on); scan.removeEventListener("pointerleave", off); };
  }, { scope: root, dependencies: [t], revertOnUpdate: true });

  return (
    <section className="inspect" ref={root}>
      <div className="view">
        <h2 key={t.inspect.h}>{t.inspect.h}</h2>
        <p className="hint">{t.inspect.lead}</p>
        <div className="scan">
          <Image className="lines" src={`${BASE}/cars/bmw-x7-lines.webp`} alt="" width={1500} height={860} unoptimized loading="eager" />
          <Image className="photo" src={`${BASE}/cars/bmw-x7.webp`} alt="BMW X7 M60i" width={1500} height={860} sizes="(max-width: 820px) 116vw, 82vw" />
          <div className="lens"><Image src={`${BASE}/cars/bmw-x7-lines.webp`} alt="" width={1500} height={860} unoptimized /></div>
          <div className="beam" />
          <ul className="pins">
            {t.inspect.p.map(([h, d], n) => (
              <li className="pin" key={h} style={{ left: `${PINS[n].x}%`, bottom: `${100 - PINS[n].y}%` }}>
                <h3>{h}</h3><p>{d}</p>
                <i className="v" style={{ height: `${PINS[n].to - PINS[n].y}cqh` }} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
