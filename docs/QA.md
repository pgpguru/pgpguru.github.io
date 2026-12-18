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

## Claims audit (December 18, 2026)

Every figure and factual claim on the three pages was traced to a source before merging.

| Claim | Source | Result |
| --- | --- | --- |
| GTB Technologies, May 2021 – Nov 2025; Get Inclusive, Dec 2020 – Mar 2021; IT support 2019–2020 | Resume | Matches |
| 150+ countries of DLP patterns; knowledge-base articles | Resume | Matches (self-reported) |
| Columbia Engineering certificates, 2020 and 2021 | Resume | Matches |
| Frontline project created July 11, 2026; platform name Frontline Drive | Lovable project record | Matches; page now names Frontline Drive |
| 10 claim stages | `CLAIM_STAGES` in current source | Matches |
| 3-step estimate flow | Current source (`estimate.ts`) and prototype | Matches |
| 12 languages | `languages.ts` in current source; 11 non-English locales seen in Search Console | Matches |
| SerpApi parts research, VIN decoding (NHTSA vPIC), OCR, per-claim caps, deduplication | Current source and migrations | Matches |
| PDF / CSV / JSON exports | `estimate-export.functions.ts` | Matches; added that exports need two-factor staff login and are hash-logged |
| Tech stack table (pdf-lib, Adobe sign, Resend, Calendly, PostHog, GitHub Actions, Lighthouse CI) | Current source | Matches |
| Search Console totals and weekly trend | GSC exports | Totals match; trend corrected to "1,600–2,700" (one week was 1,610) |

### Corrected

- Codebase figures (47.6k lines, 50 routes) came from a September 25 archive and overstated precision; replaced with facts verified in current source.
- "Hand-written HTML and CSS" was inaccurate for this AI-assisted site; reworded.
- "Technical guidance they kept using" was unverifiable; now "technical guidance and knowledge-base articles".

### Infographic review

| Visual | Verdict |
| --- | --- |
| Homepage 3D walkaround, X-ray scan | Kept: car ties to the collision shop, the scan to DLP content inspection |
| Frontline hero (concept car on a grid) | Replaced with real product screens (test data) |
| Frontline workflow, 5-stage estimate walkthrough | Kept: text verified against source |
| Simulated inspection meters | Kept, labeled simulated; now links to the real recorded test claim |
| Illustrated repair journey | Kept as an optional, labeled exhibit |
| Security hero (unlabeled boxes) | Replaced with a labeled Discover → Classify → Enforce lifecycle |
| Regex detection table, escalation playbook, search charts | Kept |
