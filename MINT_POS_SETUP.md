# Mint POS product page

Route: `/mint-pos`. The POS solutions page’s **Get Cloud POS** button opens it.

## Before publishing

- Starter (LKR 2,499/month), Growth (LKR 5,999/month) and Enterprise (LKR 12,999/month), plus their listed features, come from the supplied subscription screenshot. The data lives in `src/screen/Pages/mintPosContent.js`. Confirm user/location limits, taxes and any additional inclusions separately.
- Annual billing opens an enquiry; no annual rate or discount has been assumed. The package comparison distinguishes “not listed” from “not available”. Payments are by bank transfer and activation follows payment verification, as shown in the supplied screen.
- Supply the real trial installer and confirm operating system, trial duration, system requirements, data retention and licence terms.

## Trial download

Configure the following Vite environment variables, then restart the dev server or rebuild:

```dotenv
VITE_MINT_POS_TRIAL_URL=https://your-official-host.example/MintPOS-Setup.exe
VITE_MINT_POS_TRIAL_PLATFORM=Windows 11 (64-bit)
VITE_MINT_POS_TRIAL_DURATION=Your confirmed trial duration
```

The example values above are documentation only. Do not publish them as actual product requirements. A same-origin path such as `/downloads/MintPOS-Setup.exe` also works after placing the actual file in `public/downloads/`. Cross-origin download URLs may open in the browser depending on the host’s Content-Disposition header; configure attachment delivery on the file server.

Only HTTPS or same-origin HTTP URLs are accepted. Without a valid configured URL, the page offers **Request trial access**, opening an addressed email draft to `info@webpoint.lk`. It does not pretend a download is available. Platform and duration are shown only when supplied.

Package buttons also open email drafts with the chosen package and a request for confirmed pricing. There is no checkout, payment collection or automatic email submission.

## Product preview

The sample workspace adapts the six supplied Mint POS screens: Overview, Point of sale, Sales, Products, Accounting and Reports. “Actual screens” shows the original supplied screenshots from public/images/mint-pos/. “Try the demo” runs an interactive frontend recreation with sample data. It is not connected to the live Mint POS backend.

The demo supports search/category filters, cart quantities, customer/payment selection, a simulated sale that appears in sales history, sample receipt feedback, CSV export, accounting navigation, report-period changes and dark mode. Reset restores the sample session. Accounting submodules without sample records show an honest empty state. Closing/reloading loses demo changes. No actual payments, invoices, account records or stock updates are created.

## Expanded reference screens and dimensional motion

The workspace now includes Inventory, Customers, Loyalty, Cash sessions, Team and Subscription, in addition to the existing six modules. New supplied reference PNGs are in `public/images/mint-pos/`. Overview can display its actual dark screenshot. Other Actual screens retain the original theme of the supplied image rather than applying a misleading color filter.

The interactive theme defaults to charcoal/dark green with lime selection and button accents. The light/dark button remains available. The workspace outer frame is fixed at 700px desktop and 790px mobile; content and sidebar navigation scroll within it. Changing screen, screenshot mode or sample data does not change that outer frame size. Viewport breakpoints still adapt its width.

Inventory adjustments, customer/team edits, loyalty lookup, cash movements and cash-session opening/closing are local sample actions. They do not call real account, permission, stock or financial APIs. Reset clears all sample edits. Subscription selection opens an email enquiry.

The hero uses the existing original `src/assets/logo.png` over real product screenshots. `useMintMotion.js` drives bounded CSS perspective transforms from native page scrolling. Demo controls are never tilted, pinned or animated by that hook. Pause effects stops decorative transforms; operating-system reduced motion is respected. No new animation dependencies or WebGL runtime were added.

## WhatsApp trial enquiries and modern sales-page design

- Both **Try Mint POS** buttons and **Request trial access** open `https://wa.me/94707312180` with a URL-encoded, prefilled Mint POS enquiry. The number is the international form of 070 731 2180. Messages are never sent automatically.
- The trial request always uses WhatsApp. If `VITE_MINT_POS_TRIAL_URL` is configured, a separate **Download the official trial** link is shown; it does not replace the WhatsApp CTA. Earlier notes describing the primary trial action as email are superseded by this behavior.
- Package enquiries continue to use email. Only trial/contact actions requested for WhatsApp were changed.
- Marketing styles now use a charcoal/slate-and-mint system, oversized product-focused typography, restrained dimensional product planes, clearly separated pricing/feature sections and responsive layouts. The original WebPoint logo and all package data are retained.
- Runtime checks confirmed the three main trial CTAs have the correct international WhatsApp number, encoded messages and new-tab security attributes. No WhatsApp message was sent during validation.

## Current design: light glass and mouse-responsive 3D background

This replaces the previous charcoal marketing direction. The sales page and interactive workspace now start in light mode. The demo still has its optional theme toggle.

`MintGlassBackground.jsx` lazy-loads Three.js and renders pastel glass spheres, faceted objects and a ring behind the frosted page panels. Mouse movement changes the camera-facing scene group and object depth with smoothing. Touch input does not force pointer movement. The canvas cannot intercept clicks.

The same Pause effects control governs the background and scroll perspectives. Reduced motion disables automatic animation; visibility changes stop the render loop while hidden. Rendering resolution is capped at 1.5 device pixels. A static pastel CSS background remains if WebGL or the optional module fails. No remote image, HDR or model service is required.

The WebPoint logo, screenshot-based demo, package prices, 700px desktop / 790px mobile demo frames and WhatsApp trial links remain in place. No annual price, trial duration or installer was invented.

## Current mint ribbon refinement

The background now uses two broad, open Catmull–Rom tube ribbons in saturated mint green. Sphere, ring and faceted-object geometry was removed. Pointer parallax, gentle drift, pause, reduced-motion and static fallback behavior are retained. The brighter mint backdrop is deliberately distinct from the frosted-white, highlighted glass panels. Purple/lavender marketing accents were replaced with green; the original WebPoint logo image is unchanged.

## System document and readability

The supplied 14-slide presentation is exported unchanged to `public/documents/mint-pos-system-guide.pdf`. The product page includes a cover preview, View document (new tab), Download PDF, and Document navigation link. All links are public static assets; no sign-in is needed.

Duplicate preview captions were consolidated into the workspace footer. Secondary marketing colours are darker, body copy uses 16px, preview captions use 14px, and visible demo text is at least 12px. Product colours, background motion and fixed demo frame sizes remain.
