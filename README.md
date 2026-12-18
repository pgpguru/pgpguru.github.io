# Hashim Malik: portfolio

**Live site: [pgpguru.github.io](https://pgpguru.github.io/)**

This is my personal portfolio. I spent four years in enterprise data security and now build software for a Brooklyn collision shop. The site has three pages:

| Page | What it covers |
| --- | --- |
| [`index.html`](https://pgpguru.github.io/) | Interactive homepage: a 3D paint-booth walkaround, selected work, career and contact |
| [`frontline.html`](https://pgpguru.github.io/frontline.html) | Case study: Frontline Command Center, the AI-assisted estimating and intake platform |
| [`security.html`](https://pgpguru.github.io/security.html) | Case study: enterprise DLP and cybersecurity work at GTB Technologies |

It's a static site with no framework. GitHub Pages serves the files as they are.

---

## The homepage, piece by piece

The homepage is styled as a paint booth: the colors come from primer grey, the car's racing-yellow clearcoat, masking tape and redaction black.

| Feature | How it works | Where |
| --- | --- | --- |
| **Loader** | Shows real download progress of the 3D model, written on a strip of masking tape | `showcase.js` → `fetchWithProgress` |
| **3D intro** | The booth lights flicker on, the camera dollies in, and the name rises from behind the car. The car is drawn on a transparent canvas layered *above* the headline, so it covers the name | `showcase.js` → `intro()`; CSS stacking in `showcase.css` |
| **Mouse inspection light** | A point light follows the pointer and rakes across the clearcoat. The camera also shifts slightly with the mouse | `showcase.js` → `frame()` |
| **Scroll walkaround** | Scrolling moves the camera along a Catmull-Rom spline through four stations. It pauses at each one so the label can be read | `CAM_SCHEDULE`, `KEYS` in `showcase.js` |
| **X-ray scanner** | At the data-security station a scanner sweeps nose to tail. Two clipping planes split the car into painted and X-ray halves, and the X-ray half uses a custom fresnel shader | `paintPlane` / `xrayPlane`, `XRAY_FRAG` |
| **Live annotations** | A leader line connects each label to a point on the car, recalculated every frame | `ANCHORS` |
| **Redaction reveal** | Black bars peel off key phrases as you scroll. They're CSS background bars, so they survive line wraps | `.redact` + ScrollTrigger |
| **Panel rack** | A sticky section turns vertical scrolling into a horizontal gallery. Cards tilt and catch light under the cursor | `updateRack()`, `.panel` |
| **Career line** | The timeline draws itself and each milestone lights up as you reach it | ScrollTrigger on `.tl` |
| **Variable-font stretch** | The contact headline widens from 62% to 125% on Archivo's width axis as it scrolls in | ScrollTrigger on `.contact h2` |
| **Custom cursor and magnetic buttons** | A lagging ring with context labels ("Read", "Code"). Buttons pull toward the pointer | `gsap.quickTo` |
| **Texture** | An animated film-grain overlay | `.grain`, `assets/img/grain.png` |

### Fallbacks and accessibility

- **Reduced motion:** the OS setting or the "Reduce motion" button turns off smooth scrolling, scrubbing and the walkaround. You get a still render of the car and the same content as a normal page.
- **No WebGL, or the model fails to load (15 s timeout):** a pre-rendered poster image takes the canvas's place, and everything else still works.
- **Touch devices:** the custom cursor is off. The cameras re-center the car above the text on phones.
- There's a skip link, visible keyboard focus, and real headings and lists. Station text stays in the page for screen readers.

---

## Project structure

```
├── index.html            Homepage (interactive showcase)
├── frontline.html        Frontline Command Center case study
├── security.html         Enterprise DLP case study
├── favicon.ico
├── .nojekyll             Tells GitHub Pages to serve files as-is
├── assets/
│   ├── css/
│   │   ├── showcase.css  Homepage styles
│   │   └── site.css      Case-study page styles (same color and type tokens)
│   ├── js/
│   │   ├── showcase.js   Homepage engine (3D scene, scroll, cursor)
│   │   ├── site.js       Case-study pages: theme, motion toggle, menu, scrub demo
│   │   └── repair-cycle.js  Frontline page: 3D repair-journey demo
│   ├── models/gt3rs.glb  Draco-compressed car model (0.95 MB)
│   ├── fonts/            Archivo variable font (width axis) + OFL license
│   ├── img/              Poster fallback, social preview, grain texture, evidence/ screenshots
│   └── vendor/           Local copies of three.js, GSAP, Lenis (with licenses)
├── docs/
│   ├── INSPIRATION.md    The reference sites studied for this design
│   ├── EVIDENCE.md       What real project material is published and how it was cleaned
│   └── QA.md             Latest test results and fixes
└── scripts/
    └── publish.sh        Preview, check and publish in one command
```

Each piece exists once. All three pages share one copy of three.js and one model file.

---

## Run it locally

Browsers block ES modules and model files on `file://`, so the site needs a local server:

```bash
./scripts/publish.sh preview      # serves http://localhost:8000
```

## Publish

```bash
./scripts/publish.sh check                       # every file the pages reference exists?
./scripts/publish.sh "Describe what changed"     # check, commit, push to main
```

GitHub Pages redeploys from `main` within a minute or two of a push. This one script replaces the older publish scripts and their temporary `portfolio-publish.*` folders.

---

## Performance notes

- I shrank the car model from **9.9 MB to 0.95 MB** with [glTF-Transform](https://gltf-transform.dev/) (dedupe, weld, prune, 1024 px WebP textures, Draco geometry):
  ```bash
  npx @gltf-transform/cli optimize in.glb assets/models/gt3rs.glb --compress draco --texture-compress webp --texture-size 1024
  ```
- three.js is minified with esbuild and loaded through an import map. The font is a single 90 KB variable file.
- The renderer caps pixel ratio at 1.75 and stops drawing once the booth scrolls out of view.

## Libraries and credits

| What | License |
| --- | --- |
| [three.js](https://threejs.org/) r187 | MIT, `assets/vendor/three/LICENSE` |
| [GSAP](https://gsap.com/) 3.15 + ScrollTrigger | [GSAP standard no-charge license](https://gsap.com/standard-license) |
| [Lenis](https://github.com/darkroomengineering/lenis) 1.3 | MIT, `assets/vendor/lenis/LICENSE` |
| [Archivo](https://fonts.google.com/specimen/Archivo) variable font | SIL OFL 1.1, `assets/fonts/LICENSE-OFL.txt` |
| [Porsche 911 GT3 RS (992) model](https://willitblender.dev/assets/631920c3-eed7-415e-a7b6-c936a14dd682) by WillItBlender | Listed CC0. Not Porsche CAD; not affiliated with Porsche |

I designed and built the site with AI-assisted development (Claude), the same way I build Frontline. [docs/INSPIRATION.md](docs/INSPIRATION.md) lists the sites studied and what was taken from each as an idea. No third-party site code or assets were copied.

## About the content

- Professional history follows my resume and reported experience.
- Frontline features reflect the reviewed source modules. Revenue generation is a goal, not a verified financial result.
- Client records and proprietary security information are excluded. The estimating demo uses no live customer data and makes no paid API calls.
- The 3D damage and repair animation is illustrative, not a customer repair record.
- Real screenshots and search data on the Frontline page follow [docs/EVIDENCE.md](docs/EVIDENCE.md): test records and placeholder data only, with customer details removed before capture.
