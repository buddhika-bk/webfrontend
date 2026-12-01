# Webpoint One ERP sales page

- Product route: `/webpoint-one`.
- Homepage and Services both use `FeaturedSystems`; their Webpoint One preview and button now open this route.
- Layout follows the existing Mint POS product page. Blue/violet glass styling and a new optional `one` colour variant reuse the existing 3D background and scroll motion. Mint and SalonFlow retain their existing default variants.
- Starting price LKR 10,999/month comes from the existing ERP system card. No new tier prices or user limits were invented; visitors request a tailored quote.
- Demo and quote links open WhatsApp `94707312180` with a Webpoint One enquiry. They do not send a message automatically.

## Preview

`OneWorkspace.jsx` provides 12 app menus and 47 illustrative workspaces, application search, pinned/recent views, five sample role profiles, branch filters, sample record entry and CSV export. The frame stays 740px high on desktop and 840px on mobile; content scrolls inside it. Light and dark mode controls affect only the demo. Reset clears local sample changes and restores light mode.

All 16 supplied screenshots are available under Reference screens. Original screenshots retain their original colours. Sources live in `public/images/webpoint-one/`.

The supplied images show application/module menus, not every detailed record screen. Deep screens use clearly labelled illustrative data, with no backend calls, real payments, payroll runs, messages or access-control claims. Menus for areas not expanded in the screenshots are illustrative. Refresh resets the demo.

## Validation

`npm run build` passed. Browser checks passed for all 12 apps/47 workspaces, five role profiles, both themes, 1440/1024/390px layouts, fixed frame heights, sample record saving, branch filtering, CSV download, and homepage/Services navigation. No browser runtime errors were observed. Desktop/mobile screenshots were visually reviewed. Existing bundle-size warnings remain.

Run `scripts/check-webpoint-one.cjs` against a running preview. It uses Playwright through an installed verification runtime, with optional `PREVIEW_URL` (default `http://127.0.0.1:5182`), `PLAYWRIGHT_MODULE`, and `PLAYWRIGHT_EXECUTABLE_PATH`. No new application dependency was added.
