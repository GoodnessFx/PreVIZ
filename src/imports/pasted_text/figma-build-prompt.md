# FIGMA BUILD PROMPT  
PreVIZ
Paste this into Figma AI / Figma Make, or hand to a designer, to produce every remaining screen in the same visual language as the flagship page already built (`Previz-flagship-frontend.html`). Do not deviate from the token system below — every page must look like it belongs to the same product, not a fresh template per screen.

---

## DESIGN SYSTEM (locked — apply to every page)

**Palette**
- `--canvas` #14161A — primary background, near-black with a blue lean, never pure black
- `--surface` #1C1F24 — cards, panels
- `--surface-raised` #23262C — modals, popovers, elevated elements
- `--copper` #C9793A — primary accent (buttons, active states, the "reveal" color)
- `--copper-dim` #8A5629 — hover/disabled copper states
- `--teal` #3EA39A — secondary accent, used ONLY for data/analytics/technical labels (eyebrows, specs, metrics) — never for primary CTAs
- `--paper` #F2F0EA — primary text on dark
- `--fog` #8B9099 — muted/secondary text
- `--line` rgba(242,240,234,0.08) — hairline dividers, never full-opacity borders

**Typography**
- Display: **Fraunces** (variable serif) — headlines only, used with restraint, medium weight (500), tight letter-spacing (-0.01em). Never for body copy or UI labels.
- Body/UI: **Inter** — all interface text, labels, buttons, paragraphs
- Technical/data: **JetBrains Mono** — eyebrows, specs, analytics numbers, timestamps, anything representing precise data. This is what signals "architecture/engineering-grade precision" to the audience.

**Signature element — the aperture iris**
The circular iris-blade motif (8 blades, opens/closes) from the hero scroll indicator should reappear as a recurring motif across the product, NOT just the marketing hero:
- Loading spinners → iris opening/closing instead of a generic spinner
- Processing status (video upload) → iris fills as extraction progresses
- Analytics "completion %" visualization → iris as the primary completion-rate visual, not a bar or donut chart
- Do not overuse it decoratively — it appears specifically wherever "progress toward reveal" is the concept being shown, not as generic branding filler.

**Layout principles**
- Generous negative space; hairline dividers over boxed cards
- Numbered feature markers (01/02/03) only where sequence is real (e.g. onboarding steps) — not decoratively
- Border-radius: sharp-ish, 6–10px on cards/buttons, 100px on pills/chips only
- Motion: purposeful only — fade/slide on scroll-reveal, iris-fill on progress, no gratuitous hover bounce

**Voice**
- Active voice, plain verbs: "Save changes" not "Submit," "Duplicate project" not "Clone"
- Errors state what happened and how to fix it, never apologize, never vague
- Empty states are an invitation to act: "No projects yet — upload your first video to get started," not "No data"

---

## PAGE LIST — BUILD IN THIS ORDER

### A. Marketing site (public, unauthenticated)
1. **Homepage** — already built (`unfurl-flagship-frontend.html`) as the reference; extend with a pricing teaser and testimonial/social-proof section below the existing sections, same token system.
2. **Pricing page** — tiered cards (Starter / Growth / Agency), teal used for the metric callouts ("10 projects," "500GB storage"), copper reserved for the recommended-tier CTA only.
3. **Industry landing pages** (templated: `/real-estate`, `/architecture`, `/hospitality`, `/food-beverage`, `/fashion`, `/general`) — same page structure, swap: hero copy, example overlay chip set (Section 3 preset packs from the master build prompt), and one example showcase embed relevant to that industry. Build ONE Figma component template with content slots, not five separate designs.
4. **Public showcase page (the actual product output a tenant's visitor sees)** — this is the scroll-scrub viewer itself, essentially what's already built as the hero mechanic but as a full standalone page: tenant logo top-left (from their branding config), the scrub canvas, overlays per that tenant's overlay-style preset, a subtle "Powered by Unfurl" footer mark, and an optional lead-capture form appearing at 90%+ scroll (per Phase 7 of the master build prompt).

### B. Auth & onboarding
1. **Sign up** — email + magic link option, minimal, single column, no marketing clutter
2. **Log in**
3. **Onboarding flow** (3 steps, numbered 01/02/03 — legitimate sequence): (1) pick industry → auto-selects a preset pack, (2) set branding (logo upload, pick accent color, pick overlay style preset from the 4 built at MVP), (3) land on dashboard with one seeded example project already populated

### C. Core app (authenticated dashboard)
1. **Dashboard/project list** — grid or list of project cards, each showing cover frame thumbnail, status (processing/ready/failed — use iris motif for processing), view count
2. **New project — upload flow** — drag-drop video or image sequence, clear file requirements shown upfront (max size/duration), real progress shown during ffmpeg extraction using the iris-fill motif, not a generic bar
3. **Overlay builder** (the most important screen — this is the editor) — large canvas preview area, a 0–100% timeline scrubber below it with draggable start/end markers per overlay, a side panel listing overlays with quick-add industry chips (from the preset pack), live preview updates as markers are dragged
4. **Project settings** — rename, change overlay style preset, duplicate project, delete (with confirmation, stating consequence plainly: "This permanently deletes this project and its analytics")
5. **Branding/tenant settings** — logo, colors, custom domain (future), overlay style preset default
6. **Analytics dashboard** — per-project completion %, drop-off funnel (10% buckets) as a horizontal step-chart, most-replayed section highlighted, designed clean enough to screenshot and hand to the tenant's own client
7. **Billing** — current plan, usage against plan limits (storage/project count as simple bars, not gauges — save the iris motif for reveal-related progress, not billing), upgrade/downgrade flow
8. **Empty states** — zero-projects dashboard, zero-overlay project, zero-analytics-data project — each with a clear single next action, not a blank space

### D. Error & edge states (design once, reuse everywhere)
1. **404 page**
2. **Upload failure states** — wrong file type, file too large, network failure mid-upload — each specific and actionable
3. **Processing failure state** — extraction failed, offer retry

### E. Tier 2 (future — design direction only, do not fully build yet)
1. **3D/AR scene viewer** — same canvas-first layout language as the Tier 1 showcase page, but with orbit/dollhouse and walk-mode toggle controls styled to match (pill-shaped mode switcher, copper active state)
2. **Hotspot placement UI** (internal builder, admin/tenant-facing) — similar interaction pattern to the overlay timeline builder in item 10, but placing points in 3D space instead of on a 2D timeline

---

## WHAT "DONE" LOOKS LIKE FOR EACH PAGE

Before considering any page finished, confirm:
- It could not be mistaken for a different SaaS product — the iris motif, copper/teal palette, and Fraunces/Inter/JetBrains Mono pairing must be present and consistent
- Loading, empty, and error states are designed, not left as an afterthought
- Mobile breakpoint is designed, not just assumed to "reflow fine" — the showcase pages especially, since links get opened on mobile first
- Every button label is an active verb describing exactly what happens, and that same label is echoed in the resulting toast/confirmation