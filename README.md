# Sri Nandana Paradise – landing page

React + Vite single-page site for **Sri Nandana Paradise** (Sri Nandana Infra), built from the
e-brochure dated 12-11-26. Uses **GSAP + ScrollTrigger + SplitText**
(preloader and scroll choreography) and **Radix UI** primitives (Dialog, Tabs, Accordion, Select,
ToggleGroup, Slider), and a scroll-scrubbed construction time-lapse drawn on canvas. The enquiry forms send email through a self-contained PHP + SMTP handler,
so you don't need Composer or PHPMailer.

## Run locally

```bash
npm install
npm run php     # terminal 1: PHP server for send-mail.php on :8000
npm run dev     # terminal 2: Vite on :5173 (form posts are proxied to PHP)
```

## Before going live: set up email

Open `public/mail-config.php` and fill in:

| Key | Value |
|---|---|
| `smtp_user` / `from_email` | the Hostinger mailbox that sends the leads, e.g. `noreply@yourdomain.com` |
| `smtp_pass` | that mailbox's password |
| `to` | `info@spacez.in` (already set) |
| `cc` | the DigitalNock copy address (replace the `CHANGE_ME` placeholder) |

Hostinger SMTP is `smtp.hostinger.com`, port `465` with `ssl`. Port `587` with `tls` also works.
Recipients that still contain `CHANGE_ME` are skipped. Visitors get no auto-reply.

Every lead is also saved to `leads/leads.csv` on the server as a backup. `.htaccess` blocks web
access to that folder and to `mail-config.php`.

## Build and deploy (Hostinger)

```bash
npm run build
```

Upload the **contents** of `dist/` to `public_html/` (or to a sub-folder, because the build uses
relative paths). `dist/` already contains `send-mail.php`, `mail-config.php`, `.htaccess`, images and the brochure PDF.

## Motion and visualization

| Where | What happens on scroll |
|---|---|
| Preloader | Gold leaf draws itself, counter follows real loading (key images + fonts), teal panels part |
| Header | Gold progress line across the bottom of the header |
| Hero | Headline lines rise in; the render sinks and slows behind the content |
| Highlights | Badge marquee that speeds up and reverses with scroll velocity |
| Overview | Aerial render wipes open; stats count up |
| Promise | Section pins; the six lines take the gold light one by one |
| Amenities | Vertical scroll drives a horizontal gallery (desktop) |
| Master plan | Plan unfolds from the centre; legend follows |
| **Construction time-lapse** | Pins for three screen-heights; scrolling plays the build from hoarded empty plot to RCC frame with tower crane, block masonry, scaffolding and shade-net, finishes, then handover. A stage rail (6 stages) shows progress and jumps to any stage |
| Day to night | Pins; evening spreads out from the lit entrance, captions swap |
| Specifications, location, contact | Rows and groups ripple in; map rises |

**Find your home** (Radix ToggleGroup + Slider + Tabs): filter by type, facing and size range. Matching
homes light up on the real wing floor plans and in the unit tables; each wing tab shows its match count.
Clicking a home on the plan or in the table opens its card with a pre-filled price enquiry (emails arrive
tagged "Unit finder"). Room sizes on the plans stay blurred until the visitor sends an enquiry.

### Swapping in a photo-real video
The shipped time-lapse is built from the brochure render (64 frames in `public/timelapse/`). To replace it
with an AI-generated or real time-lapse, follow `tools/ai-keyframes/README.md`: the start and end keyframes
are included, and `tools/video-to-frames.sh` converts the video into the frame sequence.

All motion turns off for visitors with "reduce motion" set; the time-lapse then shows the finished
building and the stage rail still works.

Code map: `src/animations.js` (all ScrollTriggers, in page order), `src/components/Preloader.jsx`,
`src/components/ConstructionTimelapse.jsx` (canvas frame scrubber), `src/components/UnitFinder.jsx` (filters, plan hotspots, unit dialog).

## What's on the page

- Hero with enquiry form, plus the nine approval and feature badges from the brochure
- Overview, "Move closer to your dream" section, amenities gallery, and the master plan with its 20-item legend
- Floor plans for Wing 1, 2 and 3 with unit tables, isometric views and the car parking plan.
  The plan images stay blurred until the visitor submits an enquiry.
- Day-to-night scroll section, all 14 specification groups, and the location section (neighbourhood map,
  Google Maps embed, QR code, distances)
- Contact section, footer with RERA number and disclaimer
- Lead capture: popup 6 s after load (once per session, never after an enquiry), brochure download
  behind a form, floor plans unlocked by enquiry, WhatsApp and call buttons (a bottom bar on mobile)

Each email says which form the lead came from (hero, popup, brochure, floor plan, site visit,
contact) and includes UTM, gclid and fbclid parameters from the URL. If Google Ads (`gtag`) or the Meta Pixel
(`fbq`) is added to `index.html`, a `generate_lead` / `Lead` event fires automatically on every successful
enquiry.

## Editing content

All text, unit tables, specifications and distances live in `src/data.js`.
Images are in `public/images/` and the brochure is `public/brochure/Sri-Nandana-Paradise-Brochure.pdf`
(a compressed copy of the 22 MB original).
