# Design references

I studied these sites before redesigning the homepage. They're the names that come up again and again when web designers on Reddit and in award roundups trade "most impressive website" picks. Below each one: what it does well, and what I adapted (as an idea, not code) for this site.

> Note: I gathered this list in December 2026 from Awwwards / Webby winner lists and roundups that pull from Reddit design threads. I didn't copy or download any of these sites' code or assets. Each technique here was rebuilt from scratch.

| Site | Known for | What I adapted |
| --- | --- | --- |
| [Igloo Inc](https://www.igloo.inc/) by Abeto | One continuous Three.js world. The scroll drives a camera through it, with custom ice shaders. Awwwards Site of the Year list; 2026 Webby for Best Visual Design | **The walkaround:** scrolling moves the camera through a single scene rather than switching between sections |
| [Bruno Simon's portfolio](https://bruno-simon.com/) | You drive a small car around a 3D world to explore his work. Awwwards Site of the Month, January 2026 | **The car as the subject.** A car is central to my work (I build software for a collision shop), so it anchors the page |
| [Lusion](https://lusion.co/) | The studio's homepage won Awwwards Site of the Year 2023. Known for its physical 3D motion and surprising scroll moments | **One orchestrated intro moment** (the booth lights flickering on) instead of scattered effects |
| [Active Theory](https://activetheory.net/) | Immersive, cinematic agency work, often cited as the bar for WebGL studios | Cinematic camera holds: the camera **pauses** at each station so you can read |
| [Messenger](https://messenger.abeto.co/) by Abeto | A playful small 3D planet you explore | Restraint: low-poly scene, high craft in lighting |
| [Apple AirPods Pro](https://www.apple.com/airpods-pro/) | The reference for scroll-scrubbed product storytelling | **Scroll-scrubbing tied to the product:** the X-ray scanner sweeps as you scroll, like Apple's exploded views |
| [Unseen Studio](https://unseen.co/) | Cinematic z-axis camera moves synced to scroll; Awwwards Site of the Month | Smoothing the camera path with a spline so moves feel filmed, not stepped |
| [Lando Norris](https://landonorris.com/) | A personal brand site with heavy 3D and motion | A personal site can be a showcase without becoming a game |

## Galleries for more

- [Awwwards: Sites of the Day](https://www.awwwards.com/websites/sites_of_the_day/)
- [Codrops mesh3d](https://tympanus.net/codrops/discover/mesh3d/): Three.js / WebGL sites, tagged by technique
- [The FWA](https://thefwa.com/)

## Techniques and where they live in this repo

| Technique | File |
| --- | --- |
| Scroll-driven camera along a Catmull-Rom spline with holds | `assets/js/showcase.js` (`CAM_SCHEDULE`, `KEYS`) |
| Clipping-plane scanner with a fresnel X-ray shader | `assets/js/showcase.js` (`paintPlane`, `xrayPlane`, `XRAY_FRAG`) |
| 3D object occluding DOM text (canvas layered over the headline) | `assets/css/showcase.css` (`.hero-name`, `#scene`) |
| Redaction bars that survive line wraps (`box-decoration-break`) | `assets/css/showcase.css` (`.redact`) |
| Sticky section → horizontal gallery | `assets/js/showcase.js` (`updateRack`) |
| Variable-font width animation on scroll | `assets/js/showcase.js` (contact headline) |
| Lenis smooth scroll synced with GSAP ScrollTrigger | `assets/js/showcase.js` (top of file) |
