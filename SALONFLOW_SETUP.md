# SalonFlow sales page

- Page: `/salonflow`. Featured systems section: `/service#webpoint-systems`.
- Prices: Starter LKR 5,999/month, Growth LKR 11,999/month, Enterprise LKR 19,999/month. Edit the `plans` array in `src/screen/Pages/SalonFlow.jsx`.
- All trial/demo/package enquiries open WhatsApp `94707312180` with a product-specific message. Visitors send the message themselves.
- Package features and branch/staff limits match the owner’s supplied Starter, Growth and Enterprise details. Starter supports 1 branch/3 staff logins; Growth supports 1 branch/12 staff logins and includes Starter; Enterprise supports up to 5 branches/40 staff logins and includes Growth. Annual pricing, taxes and trial conditions are confirmed with the team.
- Ten interactive demo screens use local sample state. No real appointment, payment, supplier order or invitation is submitted. Reload/reset clears changes.
- Supplied screenshots are in `public/images/salonflow`. Customers and Finance use sample views instead of publishing supplied customer contact details.
- Warm 3D background reuses the Mint background with an optional colour variant. Mint remains the default. Pause effects and reduced-motion support are included.

## Verification

`npm run build` passed. Existing duplicate-attribute and large-bundle warnings remain.

Browser checks passed for all ten tabs, fixed 700px desktop preview height, sample sale-to-finance flow, negative-discount clamping, WhatsApp destination, both Services links, no mobile page overflow at 390px, and no browser runtime errors. Desktop and mobile screenshots were visually reviewed.

`scripts/check-salonflow.cjs` repeats those checks with Playwright. It expects a running local preview at `http://127.0.0.1:5182`. Optional environment settings: `PREVIEW_URL`, `PLAYWRIGHT_MODULE` (path to an available Playwright package), and `PLAYWRIGHT_EXECUTABLE_PATH` (installed Chromium executable). Playwright is a verification tool, not an application dependency.

## System document and readability

The supplied 13-slide presentation is exported unchanged to `public/documents/salonflow-system-guide.pdf`. The product page includes a cover preview, View document (new tab), Download PDF, and Document navigation link. No sign-in is needed.

Duplicate preview captions were consolidated into one readable workspace footer. Secondary text colours are darker; body copy uses 16px, captions 14px, and visible demo text at least 12px. Background motion and fixed demo frame sizes remain.

`scripts/check-product-documents.cjs` verifies both products' PDF responses/downloads, 1440px/390px layouts, caption overlap and minimum visible text size using the same optional Playwright environment settings as the SalonFlow check. All checks and the production build passed. PDF page counts and text extraction were verified, and all 27 rendered PDF pages were visually reviewed.

The Services SalonFlow card starts at LKR 5,999/month. The demo enquiry section has a green WhatsApp button with the WhatsApp icon and visible number 070 731 2180, linked to 94707312180.
