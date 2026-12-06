# Veo 3 / Higgsfield Studio Prompt Guide — "The Anatomy of a Suit" (Frame-to-Frame Connected Video)

> **Goal:** Generate an unbroken, luxury bespoke suit-up animation (`8` Anchor Keyframes → `7` connected Image-to-Video clips using **First-Frame + Last-Frame interpolation** in Veo 3 / Higgsfield / Runway / Kling) and split it into 24fps WebP frames for `/anatomy`.

---

## Global Consistency Lock (Paste Into Every Keyframe & Video Prompt)

- **Aspect Ratio:** `16:9` (1920×1080 or 1280×720)
- **Camera Lock:** Centered frontal medium-full studio framing, 50mm anamorphic prime lens, `f/2.8`, torso anchored at exact horizontal center (`50%`) and vertical chest center (`45%`), zero camera shake.
- **Lighting & Void:** Pitch-black obsidian studio void (`#03060C`), intense cold cobalt-blue (`#2D8CFF`) volumetric rim lighting carving edges from behind and ±45° above, subtle crisp white cool studio key light (`5600K`) illuminating fabric weave, ultra-fine floating dust motes, **NO text, NO typography, NO logos, NO watermarks**.

---

## Step 1 — Generate the 8 Anchor Keyframes (Image Model / Higgsfield Soul / Imagen 3 / Flux)

Generate these 8 images first and verify that the torso position (`50%` X, `45%` Y) aligns across every single image before animating.

### Keyframe `00` — The Anatomical Blueprint
> **Prompt:**
> Ultra-cinematic luxury studio still, 16:9 widescreen. Centered full-body glowing translucent cobalt-blue holographic anatomical wireframe male silhouette standing symmetrically facing forward over a dark obsidian reflective horizon floor with gentle luminous blue water-like light ripples at the feet. Pitch-black obsidian void background `#03060C`, volumetric cold cobalt-blue rim light, fine atmospheric dust motes, hyper-detailed, photorealistic CGI studio render, no text, no watermark.

### Keyframe `01` — Exploded Egyptian Cotton Dress Shirt
> **Prompt:**
> Ultra-cinematic luxury menswear studio product still, 16:9 widescreen. Headless crisp white Egyptian two-ply poplin dress shirt floating centered in pitch-black obsidian void `#03060C`, exploded 3D deconstruction: torso crisp and buttoned in the exact center, left and right shirt sleeves symmetrically detached outward floating mid-air, both white French cuffs symmetrically detached floating below the sleeves. Cold cobalt-blue volumetric rim lighting outlining every cotton fold, glowing dark blue horizon reflection far below, razor-sharp fabric texture, no text, no mannequin, no body.

### Keyframe `02` — Waistcoat & Bias Silk Tie Assembled
> **Prompt:**
> Ultra-cinematic luxury menswear studio still, 16:9 widescreen. Headless crisp white dress shirt with sleeves attached, tightly tailored charcoal-black five-button wool waistcoat fastened over the torso, and a black mulberry silk necktie knotted cleanly at the collar. Dark navy-black wool jacket sleeves hover symmetrically behind the shoulders in shadow. Pitch-black obsidian studio void `#03060C`, dramatic cold cobalt-blue volumetric rim lighting, subtle blue atmospheric mist, photorealistic editorial photography, no text.

### Keyframe `03` — Exploded Full-Canvas Suit Jacket
> **Prompt:**
> Ultra-cinematic bespoke tailoring CAD-style studio photography, 16:9 widescreen. Exploded 3D architectural view of a midnight-navy bespoke suit jacket floating centered around the waistcoat torso in pitch-black obsidian void `#03060C`: hand-padded horsehair full-canvas chest layers hovering slightly forward, structured shoulder pads lifted slightly above the collar, peak lapels parted symmetrically, and both wool sleeves suspended apart on left and right. Dramatic cold cobalt-blue rim light carving crisp edges on wool and canvas weave, reflective obsidian floor glow, no text.

### Keyframe `04` — The Complete Silhouette
> **Prompt:**
> Ultra-cinematic chiaroscuro menswear portrait, 16:9 widescreen. Real male model centered from thighs up wearing a complete bespoke midnight-navy three-piece suit with crisp white shirt, black silk tie, and neat white linen pocket square. Face veiled in deep shadow above the chin; his hands are raised gracefully at chest height adjusting his shirt cuff. Pitch-black obsidian studio void `#03060C`, dramatic cold cobalt-blue rim lighting along shoulders and lapels, Super 150s merino wool sheen, editorial luxury campaign quality, no text.

### Keyframe `05` — Nocturnal Street Procession
> **Prompt:**
> Ultra-cinematic nocturnal luxury menswear still, 16:9 widescreen. Rain-slicked cobblestone European street at night with soft cool-blue streetlamp bokeh and atmospheric mist. Centered protagonist in a tailored midnight-black three-piece suit and dark fedora hat striding confidently toward camera, flanked symmetrically in deeper mist by three tailored male figures wearing slate-grey, ivory-white, and deep burgundy suits with fedoras. Cold cobalt-blue rim light, wet pavement reflections, high-contrast film look, no text.

### Keyframe `06` — The Procession (Four Signature Tones)
> **Prompt:**
> Ultra-cinematic medium-wide tracking shot still, 16:9 widescreen. Continuation of the rain-slicked nocturnal street procession: camera closer past the foreground dark-suited man so the three tailored gentlemen in brushed slate grey, crisp pearl ivory white, and deep oxblood burgundy suits with fedoras are clearly visible walking forward through cool blue mist and bokeh streetlamps. Photorealistic editorial cinematography, dramatic chiaroscuro contrast, no text.

### Keyframe `07` — The Last Quarter-Inch (Macro Cuff Detail)
> **Prompt:**
> Extreme macro luxury tailoring photograph, 16:9 widescreen. Diagonal close-up across a midnight-navy Super 150s merino wool jacket sleeve cuff resting above a luminous cold-blue-lit white satin shirt cuff with a dark glossy cufflink. Crisp hand pick-stitching along the cuff seam and four glossy hand-shanked dark horn buttons aligned neatly on working surgeon's cuffs. Pitch-black obsidian void, razor-sharp macro wool weave, volumetric cobalt specular highlights, fine dust motes, no text.

---

## Step 2 — Generate 7 Connected Veo 3 Video Clips (First-Frame → Last-Frame)

In **Veo 3 (Google AI Studio / Flow / Vertex AI)** or **Higgsfield**, use **Frames-to-Video (Start Frame + End Frame)** for each clip (`3s–4s`, `24fps`, `16:9`). Connecting `End Frame of Clip N = Start Frame of Clip N+1` guarantees zero jumps!

| Clip | Start Frame | End Frame | Veo 3 Motion Prompt |
| :--- | :--- | :--- | :--- |
| **Clip 1** | `ch00` | `ch01` | Smooth cinematic transformation in pitch-black studio void: the glowing cobalt-blue holographic anatomical wireframe ripples upward with electric light particles and seamlessly solidifies into a crisp white Egyptian cotton dress shirt; simultaneously the left and right sleeves detach smoothly outward and the two French cuffs float downward into balanced exploded symmetry. Ultra-smooth 24fps motion, locked centered camera, cold cobalt rim-light, zero flicker. |
| **Clip 2** | `ch01` | `ch02` | Smooth magnetic garment assembly in dark obsidian studio: the floating white shirt sleeves and cuffs glide smoothly inward along graceful arcs and lock seamlessly onto the shirt torso; simultaneously a black five-button waistcoat and black silk tie sweep in from shadow, wrapping tightly around the chest as the buttons fasten and dark wool jacket sleeves slowly orbit into view behind the shoulders. Locked camera, dramatic cobalt rim-light, silky photorealistic cloth physics. |
| **Clip 3** | `ch02` | `ch03` | Smooth architectural reveal: dark bespoke jacket layers glide forward from the rear shadow and suspend in a balanced 3D exploded formation around the waistcoat—hand-padded chest canvas hovering forward, sculpted shoulder pads rising cleanly above the shoulders, lapels opening outward, and detached wool sleeves floating symmetrically on each side. Subtle gentle camera push-in, floating dust motes, cold cobalt volumetric rim lighting. |
| **Clip 4** | `ch03` | `ch04` | Seamless kinetic lock-in: every exploded jacket layer—shoulder pads, full-canvas chest, lapels, white pocket square, and detached sleeves—glides smoothly inward and snaps together onto a real chiaroscuro male model in a midnight-navy bespoke suit; the model smoothly raises his hands to adjust his shirt cuff as studio key light sweeps across his shoulders. Locked moody chiaroscuro lighting, photorealistic luxury campaign motion. |
| **Clip 5** | `ch04` | `ch05` | Continuous cinematic dolly-back transition: as the camera glides smoothly backward, a dark fedora hat materializes onto the central suited figure while the pitch-black studio void dissolves seamlessly into wet nocturnal European cobblestones, glowing cool-blue bokeh streetlamps, and rising mist; three additional tailored gentlemen in fedoras stride forward from the fog flanking him. Smooth 24fps filmic motion. |
| **Clip 6** | `ch05` | `ch06` | Smooth forward Steadicam glide through the nocturnal procession: the camera pushes smoothly past the central black-suited protagonist into crisp medium focus on the flanking tailored men in slate grey, ivory white, and deep burgundy suits striding down the rain-slicked street in dramatic cobalt-blue chiaroscuro lighting. Natural fabric drape in motion, subtle mist drift. |
| **Clip 7** | `ch06` | `ch07` | Continuous sweeping macro push-in: the camera smoothly accelerates and tilts diagonally toward the sleeve of the midnight-navy jacket, dissolving the street mist back into pitch-black studio void as it settles into an extreme macro close-up of the woven Super 150s wool cuff, hand pick-stitching, four glossy horn buttons, and luminous white satin shirt cuff with dark cufflink. Razor-sharp rack focus, floating dust motes. |

---

## Step 3 — One-Command MP4 → 24fps WebP Frame Extraction

Once you have downloaded `clip1.mp4` ... `clip7.mp4` (or a single combined `veo_suit.mp4`), run:

```bash
cd "/Users/aryanqbz/.gemini/antigravity/scratch/editorial-commerce-replica"
./scripts/split_veo_video.sh path/to/clip1.mp4 path/to/clip2.mp4 path/to/clip3.mp4 path/to/clip4.mp4 path/to/clip5.mp4 path/to/clip6.mp4 path/to/clip7.mp4
```

This script automatically:
1. Concatenates all 7 clips cleanly at `24fps` (`yuv420p`, `libx264`).
2. Extracts dual-tier WebP sequences into `public/frames/desktop/frame_%04d.webp` (`1440w`) and `public/frames/mobile/frame_%04d.webp` (`720w`).
3. Writes `public/frames/meta.json` with the exact extracted `totalFrames` count so `/anatomy` (`ScrollyCanvasEngine.tsx`) immediately scrubs all frames smoothly at 60/120fps without touching code!
