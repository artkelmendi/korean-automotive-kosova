# Korean Automotive Kosova

One-page site. Next.js (App Router), GSAP, Three.js, Lenis.

    npm install
    npm run dev      # http://localhost:3000
    npm run build    # static site in out/

## Changing content

- **Phones and addresses:** `lib/data.ts`
- **Texts (Albanian and English):** `lib/i18n.ts`
- **Colours:** the variables at the top of `app/globals.css`
- **3D car:** `components/car-scene.ts`, an original unbranded model (body lines, paint, studio lights)
- **3D ship scene:** `components/journey-scene.ts` (`SKY` = time of day, `CAM` = camera path)

A showcase page: no listings or prices, so nothing needs regular updating.

## Publishing

GitHub Pages serves the `gh-pages` branch, which holds the contents of `out/`.
Build it with `NEXT_PUBLIC_BASE_PATH=/korean-automotive-kosova npm run build`.
