# Authentic Site Blueprint & Full-Stack Replication Specification

> **Purpose:** Complete, battle-tested architectural, visual, motion, backend, and AI-media specification to replicate both flagship experiences cleanly with an intelligent coding model—incorporating every authentic UI detail and every production pitfall discovered during live implementation.

---

## 1. Non-Negotiable Visual & Engineering Mandates

1. **Photographic & Cinematic Realism Only (No Geometric Placeholders):**
   - **Experience A (`/`):** Every lookbook model (`01`–`06`), garment cutout, sneaker profile (`01`–`07`), and the `Lumina Slider` hero banner MUST use real studio photography or photorealistic AI studio renders—never flat 2D vector figures or primitive silhouettes.
   - **Experience B (`/anatomy` — Octaboot Suit Anatomy):** **DO NOT use procedural Three.js / WebGL primitive meshes (boxes/cylinders/spheres)** to approximate suits or human bodies. Authentic luxury results require **generating seamless MP4 video clips (e.g., Higgsfield MCP / Kling / Veo / Runway image-to-video) and extracting them into WebP/AVIF frame sequences (`24–30fps`) scrubbed on a HiDPI HTML5 `<canvas>`**.
2. **Stacking Context Isolation (`z-index` Safety):**
   - Apply CSS `isolation: isolate` (`isolate`) to `LookbookStage` and `OrbitalWheelStage`. Any fullscreen overlay (`ProductQuickView`, `CartDrawer`) MUST live at `z-[999]` outside those sections so centered carousel models (`z-index: 100`) never bleed over modals.
3. **Universal Outfit Item Closeup:**
   - Every hotspot pin (`1`, `2`, `3`) and every sidebar piece row (`Hoodie Black`, `Sweatshirt Plus`, `Tshirt`, `Wide Cord Trousers`, and all 7 sneakers) MUST open `ProductQuickView`, dynamically switching `SHOE SIZE` (`40`–`46`) vs. `GARMENT SIZE` (`S`–`XL`) and providing an expandable `"View full details →"` closeup spec panel (material, silhouette, origin, care, SKU, stock).
4. **Zero Chrome Back/Forward Swipe Conflict:**
   - Set `overscroll-behavior-x: none;` on both `html` and `body`.
   - Do **NOT** hijack horizontal `wheel` events across the entire stage. Scope a native non-passive (`{ passive: false }`) `wheel` listener strictly to the tactile `DRAG THE WHEEL` pill control, keeping `←`/`→` buttons, click-to-focus, and pointer dragging as primary controls.
5. **Offline-Safe Typography:**
   - Use local `.woff2` files (`next/font/local`) or resilient `@font-face` / system editorial stacks (`Helvetica Neue` / `Inter` + `Didot` / `Cormorant Garamond` + `JetBrains Mono`) so builds never fail when remote font CDNs are unreachable. Always apply `font-variant-numeric: tabular-nums` to prices, counters (`01 / 07`), and size grids.

---

## 2. System Architecture

```mermaid
flowchart LR
    Browser["Client (Next.js 15 + React 19 + Lenis + Canvas)"] -->|"App Shell & Static UI"| CDN["Edge CDN"]
    Browser -->|"Dual-Tier WebP Frame Sequence + Cutouts"| R2["Object Storage (R2 / S3)"]
    Browser -->|"REST / JSON API"| API["Next.js Route Handlers"]
    API -->|"Looks, Hotspots, Products, Variants, Chapters, Fittings"| DB["Relational DB (SQLite / PostgreSQL)"]
    API -->|"Session Cart & 10% Bundle Locks"| Cache["Redis / Session Store"]
    MediaPipe["AI Video Pipeline (Higgsfield MCP -> Stitched MP4 -> FFmpeg WebP Frames)"] -->|"24fps Frames + manifest.json"| R2
    PhotoPipe["Studio Photo Pipeline (6 Models + Cutouts + BiRefNet Alpha)"] -->|"Transparent PNG/WebP"| R2
```

---

## 3. Experience A — Editorial Lookbook, 3D Orbital Wheel & Hero (`/`)

### 3.1 Design Tokens (`cyclorama` theme)
- **Background:** `#ECECEC` seamless studio cyclorama (`#F4F4F4` elevated cards/drawer, `#0A0A0A` primary CTA, `#6E7271` disabled CTA).
- **Ink:** `#111111` primary, `#5A5A5A` secondary, `#8A8A8A` muted.
- **Hairline Borders:** `1px solid rgba(17, 17, 17, 0.11)`.

### 3.2 Section 1: *"Try the Look."* Split Stage
- **Layout:** `100dvh` asymmetric 2-column split (`~70%` left stage / `~30%` right `In this look` drawer, stacked on mobile).
- **Optical Depth-of-Field Carousel:**
  - 6 full-body studio male models (`01 The City Edit`, `02 Gallery Opening`, `03 Gallery Opening`, `04 Studio Day`, `05 Nocturne Cut`, `06 Studio Day`) sharing an identical head-to-toe camera horizon line on `#ECECEC`.
  - Spring-interpolated continuous active index $u$ drives each model $i$ via signed offset $\Delta_i = i - u$:
    - $\text{translateX}_i = \Delta_i \cdot W_{\text{slot}} \cdot (1 - 0.085 \cdot \min(|\Delta_i|, 2.2))$
    - $\text{scale}_i = \max(0.68,\; 1 - 0.125 \cdot |\Delta_i|)$
    - $\text{blur}_i = |\Delta_i| < 0.06 \;?\; 0 : \min(8\text{px},\; 2.7 \cdot |\Delta_i|^{1.15})$
    - $\text{opacity}_i = \max(0.24,\; 1 - 0.22 \cdot |\Delta_i|)$
    - $\text{zIndex}_i = 100 - \text{round}(|\Delta_i| \cdot 12)$ (contained inside `isolate`!).
  - Floating `68×68px` circular `VIEW` button near active torso enters **Inspect Mode**:
    - Header transitions from `Try the Look.` to `LOOK 0X` / `{title}`.
    - Non-active models fade out; top-right shows `✕` close and `🔍` zoom toggle.
    - Numbered white pulsing hotspot pins (`1`, `2`, `3`) appear at normalized `(pinXPct, pinYPct)` garment coordinates; bottom instruction reads `TAP A DOT TO SHOP THE PIECE`.
- **Bottom Timeline Bar:** `←`, 6 expanding segments (active segment expands `flex-[2.6]` with `#111111` bar and reveals look title), `▶`/`⏸` autoplay toggle, and `→`.
- **Right Drawer (`In this look` / `3 PIECES`):**
  - Crossfades 3 pieces per active look with optional `NEW` badge, brand eyebrow (`NIKEY | PASSWORD |`, `NIKE`), title, price, and `+` quick-add.
  - Sticky footer: `Complete the look` / `Bundle all 3 and save 10%`, strikethrough sum → server-computed 10%-off price, and `Add full look to bag →`.

### 3.3 Section 2: Curved 3D Orbital Sneaker Showcase (`01 / 07` – `07 / 07`)
- **Persistent Top Bar:** `←` back to top, compact 6-look timeline, `▶`, `→`, and compact bundle total + `Add full look to bag →`.
- **Parametric Diagonal-Curved Arc:**
  - Faint diagonal curve SVG guide behind 7 alpha-transparent lateral sneaker cutouts (`Air Jordan 12 Retro`, `Luka 5`, `Tatum 5 Orbit`, etc.) with soft ground shadows.
  - For orbital distance $\delta_i = i - \theta$:
    - $x_i = \delta_i \cdot (0.195 \cdot W) + |\delta_i|^{1.32} \cdot \text{sign}(\delta_i) \cdot 20$
    - $y_i = -\delta_i \cdot (0.165 \cdot H) + \delta_i^2 \cdot (0.028 \cdot H)$
    - $\text{scale}_i = \max(0.22,\; 1.0 - |\delta_i| \cdot 0.265)$
    - $\text{rotate}_i = -\delta_i \cdot 4.2^\circ$, $\text{blur}_i = |\delta_i| < 0.06 \;?\; 0 : \min(4.5\text{px},\; |\delta_i| \cdot 1.25)$
- **Left Spec Column:** `0X / 07`, bold uppercase title (clip-animating on index change), `$149.00`, underlined `View details →`.
- **Bottom Controls:**
  - Center tactile cylindrical pill (`240×18px`, knurled vertical ticks shifting via `backgroundPositionX: -phase * 38px`) labeled `01` · `DRAG THE WHEEL` · `07`, supporting pointer drag inertia, keyboard arrows, and scoped horizontal wheel on the bar itself.
  - Bottom-right `4×2` EU size selector (`40`–`46`).
- **Fullscreen Quick-View & Closeup Overlay (`z-[999]`):**
  - Supports ALL catalog items (apparel + footwear), size selector, stateful CTA (`Select a size` muted gray → `Add to bag — Size X` black), expandable `View full details →` specs + zoom, bottom thumbnail strip, and `← XX / YY →` navigation.

### 3.4 Section 3: Manifesto & `Lumina Slider` Hero
- **Manifesto:** Centered heavy sans `OBSESSED.` with scroll-velocity optical echo shadow + 2-line body (`We make things that work better and last longer. Our products solve real problems with clean design and honest materials`).
- **Full-Bleed Portrait Banner:** Dramatic high-contrast portrait wearing glowing amber visor with horizontal optical streak blur; bottom-left `Cormorant Garamond` `Lumina Slider`, `A soft, radiant light that illuminates the soul`, underlined `SHOP NOW`, and link to `/anatomy`.

---

## 4. Experience B — Octaboot Suit Anatomy (`/anatomy`) via MP4 → Frame Scrubbing

> [!IMPORTANT]
> **Mandatory Rendering Architecture:** The Octaboot section MUST be built using **authentic generated/filmed MP4 video clips broken into discrete WebP/AVIF frames and scrubbed smoothly on an HTML5 `<canvas>`**. Never seek `<video>.currentTime` directly on scroll (causes 150–400ms GOP keyframe decode stalls), and never replace the video with low-poly procedural 3D meshes.

### 4.1 MP4 Production & FFmpeg Frame-Breaking Pipeline
1. **Generate 8 Studio-Consistent Keyframe Anchors (`16:9`, `#03060C` void + `#2D8CFF` volumetric rim light, torso centered identically):**
   - `ch00`: Glowing cobalt holographic anatomical silhouette over reflective blue horizon.
   - `ch01`: Exploded crisp white Egyptian cotton dress shirt (detached sleeves + floating cuffs).
   - `ch02`: Tailored 5-button black waistcoat & bias-cut silk tie assembling over shirt; jacket panels orbiting behind.
   - `ch03`: Exploded full-canvas bespoke jacket (chest canvas, shoulder pads, lapels, sleeves suspended apart).
   - `ch04`: Complete 3-piece silhouette on live model adjusting cuffs in chiaroscuro lighting.
   - `ch05`: Wet nocturnal cobblestone street; fedora protagonist striding forward flanked by 3 suited companions.
   - `ch06`: Procession close-up showcasing 4 signature suiting colorways (slate, obsidian, ivory, burgundy).
   - `ch07`: Macro sleeve cuff showing wool twill weave, hand pick-stitching, 4 glossy horn buttons, and luminous satin cuff + cufflink.
2. **Generate 7 Seamless Transition MP4 Clips (Higgsfield MCP / Image-to-Video):**
   - Anchor each clip's start frame to `ch0[k]` and end frame to `ch0[k+1]` (`2s–3s` per clip at `24fps` or `30fps`), then concatenate into a single `stitched_anatomy.mp4` (`~16–20s`, `384–480` frames).
3. **Break MP4 into Dual-Tier WebP Frame Sequences via FFmpeg:**
```bash
# Desktop sequence (1440w, high-clarity WebP)
ffmpeg -i stitched_anatomy.mp4 \
  -vf "fps=24,scale=1440:-2:flags=lanczos" \
  -c:v libwebp -quality 84 -compression_level 6 \
  public/frames/desktop/frame_%04d.webp

# Mobile sequence (720w, lightweight)
ffmpeg -i stitched_anatomy.mp4 \
  -vf "fps=24,scale=720:-2:flags=lanczos" \
  -c:v libwebp -quality 78 -compression_level 6 \
  public/frames/mobile/frame_%04d.webp
```

### 4.2 Zero-Break HiDPI `<canvas>` Frame Scrubber (`ScrollyCanvasEngine.tsx`)
To guarantee **zero broken frames, zero black flashes, and zero stutter** during fast scrubbing:
1. **Runway & Smoothing:** Wrap sticky `100dvh` `<canvas>` inside a `900vh` Lenis-smoothed container. Lerp `pCurrent += (pTarget - pCurrent) * 0.11` inside `requestAnimationFrame` and map to `targetIdx = Math.round(pCurrent * (totalFrames - 1))`.
2. **3-Pass Progressive Decoder:**
   - **Pass 1 (Blocking First-Paint Gate `< 400ms`):** Fetch & `img.decode()` every `stride = 8` frame (`~50` frames) plus frames `0..12`.
   - **Pass 2:** Fill `stride = 2` frames in 6-wide concurrent batches.
   - **Pass 3:** Fill remaining odd frames for lossless 24fps smoothness.
3. **Nearest-Loaded Frame Fallback:** If the user drags the scrollbar faster than Pass 2 finishes and `frames[targetIdx]` is not yet decoded, scan `targetIdx ± offset` to render the nearest already-decoded `HTMLImageElement` / `ImageBitmap`—never skip drawing or clear to black.
4. **Cover-Fit & DPR Scaling:** Set `canvas.width = innerWidth * Math.min(devicePixelRatio, 2)` and draw frames using aspect-preserving `drawImageCover`.
5. **Reduced Motion Fallback:** Under `prefers-reduced-motion: reduce`, render static chapter hero stills at discrete scroll snap points.

### 4.3 Synchronized Chapters (`00`–`08`), HUD & Fitting Footer
- **Overlay Layer:**
  - `DustParticleCanvas` (`mix-blend-mode: screen`, 75 subtle upward-drifting light motes).
  - Right-edge `2px` vertical scroll rail + bottom hairline progress line with italic serif chapter numeral (`01`..`07`).
  - `00` (`OCTABOOT · BESPOKE SINCE MCMXCV` / `The Anatomy of a Suit`), `01` (`THE FOUNDATION` / `A Shirt of Pure Cotton` / `CLOTH · EGYPTIAN TWO-PLY POPLIN, 120S`), `02` (`THE WAISTCOAT` / `Structure, Held Close` / `SILK · MULBERRY, WOVEN IN COMO`), `03` (`THE CANVAS` / `Built on Full Canvas` / `CONSTRUCTION · HAND-PADDED FULL CANVAS`), `04` (`THE CUT` / `The Complete Silhouette` / `CLOTH · SUPER 150'S MERINO, 240G`), `05` (`THE MAN` / `Made to Be Worn` / `FIT · INDIVIDUALLY MADE TO MEASURE`), `06` (`THE PROCESSION` / `A Language of Colour` / `PALETTE · FOUR SIGNATURE TONES`), `07` (`THE DETAIL` / `The Last Quarter-Inch` / `FINISH · WORKING SURGEON'S CUFFS`).
  - `08` Closing CTA (`THE HOUSE OF FASHION` / `Tailoring for the few.` / `BOOK A PRIVATE FITTING` modal) + 3-column `OCTABOOT` footer (`ATELIER`, `WARDROBE`, `VISIT`, `© 2026 Octaboot Bespoke — Made by hand, for a lifetime.`).

---

## 5. Backend Schema & API Contracts

### 5.1 Relational Tables
- `products (id, slug, brand, title, category, price_cents, is_new, cutout_url, detail_copy, wheel_order)`
- `product_variants (id, product_id, size_label, sku, stock_qty)`
- `looks (id, look_number, title, model_img_url, bundle_discount_bps)`
- `look_pieces (id, look_id, product_id, sort_order, pin_x_pct, pin_y_pct)`
- `carts (id, session_token, updated_at)`
- `cart_items (id, cart_id, variant_id, bundle_look_id, quantity, unit_price_cents)`
- `scrollytelling_chapters (id, experience_slug, chapter_num, eyebrow, headline, body_copy, spec_label, spec_value, align, progress_start, progress_end)`
- `fitting_appointments (id, client_name, client_email, atelier_city, preferred_date, cloth_interest, notes, status, created_at)`

### 5.2 API Endpoints
- `GET /api/looks` — Ordered 6 looks + hotspot coordinates + server-computed bundle total (`10%` off).
- `GET /api/footwear-wheel` — 7 orbital sneakers + live EU variant stock.
- `GET /api/cart` & `POST /api/cart` — `add_item`, `add_bundle` (atomic 3-piece addition with `bundle_look_id` and server-verified 10% discount), `remove_item`.
- `GET /api/anatomy/manifest` — Returns `totalFrames`, `fps`, `framePattern` (`/frames/{desktop|mobile}/frame_{index}.webp`), `strideBootstrap`, and the 9 synchronized chapter timing windows.
- `POST /api/fittings` — Validates and persists private fitting appointments.

---

## 6. Turnkey Replication Prompt for an Intelligent Model

```markdown
Build a production Next.js 15 (App Router, TypeScript, Tailwind CSS) dual-route luxury/streetwear flagship site strictly following `SITE_BLUEPRINT.md`:

1. Route `/` (Studio Cyclorama `#ECECEC`):
   - `LookbookStage` (`isolate`): 70/30 split with optical DoF 6-model carousel (`translateX`, `scale`, `blur`, `opacity`), floating `VIEW` trigger, Inspect Mode (`LOOK 0X`, `✕`, `🔍`, numbered pins `1..3`), 6-segment timeline, and `In this look` dynamic drawer with 10% bundle footer.
   - `OrbitalWheelStage` (`isolate`): Persistent compact bar, diagonal-curved 7-sneaker arc, animated left spec column, knurled `DRAG THE WHEEL` pill with scoped native non-passive wheel listener + pointer inertia, and `4x2` EU size chips (`40`–`46`).
   - `ProductQuickView` (`z-[999]`): Must open for ANY item (apparel + footwear) from pins, sidebar rows, or sneaker wheel, with `SHOE SIZE` / `GARMENT SIZE` toggle, `Select a size` -> `Add to bag`, and expandable `View full details →` closeup specs.
   - `ManifestoAndHero`: Scroll-velocity ghosting `OBSESSED.` block + full-bleed `Lumina Slider` dark visor portrait.
   - Enforce `overscroll-behavior-x: none` on `html, body` so Chrome back/forward swipe never conflicts.

2. Route `/anatomy` (Nocturnal Atelier `#03060C` — Octaboot):
   - **MANDATORY:** Use MP4 video clips (generated via Higgsfield MCP / video model or supplied MP4) extracted via FFmpeg into dual-tier WebP frame sequences (`public/frames/{desktop,mobile}/frame_%04d.webp`) and rendered via a HiDPI `<canvas>` progressive 3-pass frame scrubber (`ScrollyCanvasEngine.tsx`) with `img.decode()` and nearest-frame fallback. Do NOT use primitive Three.js geometry.
   - Layer `DustParticleCanvas`, right scroll rail, bottom hairline progress bar, 9 synchronized narrative chapters (`00`–`08`), `BOOK A PRIVATE FITTING` modal, and 3-column `OCTABOOT` footer.

3. Backend & Offline Safety:
   - Use relational DB (`node:sqlite` or PostgreSQL) for `/api/looks`, `/api/footwear-wheel`, `/api/cart`, `/api/anatomy/manifest`, and `/api/fittings`.
   - Use local/offline-safe font stacks (`next/font/local` or CSS `@font-face`) with `tabular-nums` so production builds succeed without network access.
```
