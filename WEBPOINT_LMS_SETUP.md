# LMS System page

- Route `/webpoint-lms`, product key `webpoint-lms` (both unchanged, so old links and orders keep working). Display name: LMS System.
- Facts come from the client guide, served at `public/documents/lms-system-guide.pdf` (cover image: `lms-system-guide.jpg`). When the guide changes, replace both, then check the page count and size shown on the page.
- Page: `src/screen/Pages/WebpointLMS.jsx`. Text and sample data: `lmsContent.js`. Interactive sample school: `LmsWorkspace.jsx`. It runs only in the browser and sends nothing.
- Screens: `public/images/lms-system/`.
- The name, price and summary also appear in `src/data/works.js`, `src/components/FeaturedSystems.jsx`, `src/screen/Home/Home.jsx`, and in ShopBackend `utils/productCatalog.js`, `chatKnowledge.js`, `chatFallback.js` and `chatSales.js`.
