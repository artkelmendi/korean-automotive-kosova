# Korean Automotive Kosova

One-page site. Next.js (App Router), GSAP, Three.js, Lenis.

    npm install
    npm run dev      # http://localhost:3000
    npm run build    # static site in out/

## Changing content

- **Cars, prices, phones, addresses, sale end date:** `lib/data.ts`
- **Texts (Albanian and English):** `lib/i18n.ts`
- **Car photos:** `public/cars/<id>.webp` (1500x860, transparent background) and `<id>-sm.webp` (760x436).
- **Colours:** the variables at the top of `app/globals.css`
- **3D ship scene:** `components/journey-scene.ts` (`SKY` = time of day, `CAM` = camera path)

Stock was taken from Instagram on 22 December 2026 and does not update by itself.
