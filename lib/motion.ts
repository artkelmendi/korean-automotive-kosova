import { gsap } from "./gsap";

/** Big headings widen along the typeface's own width axis as they scroll in. */
export function stretchHeading(el: Element) {
  gsap.fromTo(el, { fontStretch: "62%" }, {
    fontStretch: "125%", ease: "none",
    scrollTrigger: { trigger: el, start: "top 100%", end: "top 45%", scrub: 0.4 },
  });
}
