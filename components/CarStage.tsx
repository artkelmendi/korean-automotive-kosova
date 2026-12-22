"use client";
import { useEffect, useRef } from "react";
import type { CarScene, CarState } from "./car-scene";

/** Canvas for the 3D car. Three.js loads only when the canvas is about to be seen. */
export default function CarStage({ state, onReady }: { state: React.RefObject<CarState>; onReady?: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const ready = useRef(onReady);
  useEffect(() => {
    const el = ref.current!;
    let scene: CarScene | null = null, dead = false, seen = false;
    const near = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      const { CarScene } = await import("./car-scene");
      if (dead) return;
      try { scene = new CarScene(el, state.current, ready.current); scene.setActive(seen); } catch { el.style.display = "none"; ready.current?.(); }
    }, { rootMargin: "80% 0px" });
    near.observe(el);
    const live = new IntersectionObserver(([e]) => { seen = e.isIntersecting; scene?.setActive(seen); });
    live.observe(el);
    return () => { dead = true; near.disconnect(); live.disconnect(); scene?.dispose(); };
  }, [state]);
  return <canvas className="car-canvas" ref={ref} aria-hidden="true" />;
}
