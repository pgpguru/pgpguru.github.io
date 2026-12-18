# QA report: December 18, 2026

Tested locally with headless Chrome. WebGL ran through SwiftShader, which draws 3D on the CPU, so it is much slower than a real graphics card.

## Lighthouse

| Page | Performance | Accessibility | Best practices | SEO | Largest paint |
| --- | --- | --- | --- | --- | --- |
| Homepage, desktop | 62 | 100 | 100 | 100 | 0.2 s |
| Homepage, mobile | 62 | 100 | 100 | 100 | 0.9 s |
| Frontline, mobile | 100 | 100 | 100 | 100 | 1.4 s |
| Security, mobile | 100 | 100 | 100 | 100 | 1.0 s |

The homepage performance score is held down by total blocking time from software-rendered WebGL during the intro (about 1.9 s desktop, 7.8 s mobile in this environment). Expect it to be much lower on a real GPU; confirm on a Mac and an iPhone.

## Fixed in this pass

| Problem | Fix |
| --- | --- |
| Headline and subtitle hidden until the 3D model loaded (mobile largest paint 13.9 s) | Hero text is visible from first paint; the intro now brightens it like booth lights turning on. Largest paint 0.9 s |
| 3D scene redrew every frame even when nothing moved (blocking time 17.8 s desktop / 83 s mobile) | Renders only when the scroll position, pointer or animation changes; lighter pixel ratio and shadows on phones |
| Secondary grey text failed contrast (3.7:1) on case-study pages | `--muted2` raised to 5:1 in dark and light themes |
| "HM" link's accessible name didn't include its visible text | Visible "HM" plus visually hidden "Hashim Malik, home" |
| Case-study links pointed to `index.html#projects`, which no longer exists | Now `index.html#work` |
| Unlabeled canvases and `aria-label` on plain `div`s | `role="img"` / `role="group"` added |
| Raw `&` in the page title | Encoded |

## Also checked

- HTML validation ([html-validate](https://html-validate.org/), recommended rules): all three pages pass
- No console errors on any page; no horizontal overflow at 390 px
- Keyboard: skip link first, visible focus on every tab stop checked; chart bars are focusable and show their value
- Reduced-motion mode and the no-WebGL poster fallback
- Light theme on the case-study pages
- `./scripts/publish.sh check`: every referenced local file exists
