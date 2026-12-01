# Webpoint LMS sales page

- Route: `/webpoint-lms`. The existing homepage and Services `FeaturedSystems` cards now open this route.
- Structure follows the Mint POS product pages, with navy/gold glass styling, a learning-focused hero, demo, feature overview, quote section, WhatsApp enquiry and FAQs.
- Starting price LKR 8,999/month matches the previously listed LMS system card. Learner/teacher limits, integrations, taxes, setup and support are confirmed through a quote; no package allocations or trial duration were invented.
- Enquiry links open WhatsApp `94707312180` with LMS-specific text. They do not send messages automatically.
- The optional `lms` background variant uses gold and blue 3D ribbons, mouse movement, pause and reduced-motion behaviour. Other product variants are unchanged.

## Interactive preview

Ten screens: Home, Math lessons, Practice, My tutes, Game Mode, Math tutor, Messages, My progress, My profile and Help. Light/dark modes apply throughout. The fixed frame is 740px desktop and 840px mobile, with internal scrolling.

Selected maths examples illustrate the provided student portal rather than a full curriculum. The eight sample lessons support searching, status filtering, reading, multiple-choice practice and progress updates. My tutes includes a one-page sample PDF and local assignment hand-in. The sample game has five sequential addition challenges, XP, coins and three character options.

Tutor responses are prepared examples in English, Sinhala and Singlish. No AI API is connected. Messages, attachment filenames, assignments and profile edits remain local; no files are uploaded and no teacher is contacted. Reload or Reset demo clears changes.

All eleven supplied images are available through Reference screens, retaining original branding and theme. Interactive learner and teacher names are generic samples. Assets: `public/images/webpoint-lms/`. Worksheet: `public/documents/lms-sample-circles-worksheet.pdf`, clearly labelled as illustrative demo material.

## Verification

Production build passed. `scripts/check-webpoint-lms.cjs` verifies all ten screens in both themes; practice scoring and progress; sample assignment, game and multilingual tutor actions; local messages and profile; PDF download; all eleven reference options; desktop/tablet/mobile widths (1440, 1024, 390); fixed frame heights; and homepage/Services navigation. No browser runtime errors were observed. Desktop/mobile screenshots and the rendered PDF were visually reviewed.

To repeat the browser check, use a running preview and an available Playwright verification runtime. Optional environment variables: `PREVIEW_URL` (default `http://127.0.0.1:5182`), `PLAYWRIGHT_MODULE`, `PLAYWRIGHT_EXECUTABLE_PATH`. No application dependency was added. Existing bundle-size warnings remain.
