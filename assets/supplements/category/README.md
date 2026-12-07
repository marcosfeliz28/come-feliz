# Category package reference images

Nine authentic third-party supplement packages, displayed only as visual references. The app labels each image as a packaging reference and states that there is no sponsorship or recommendation and manufacturer claims are unverified.

Source URLs, product identity, processing details, and SHA-256 hashes are recorded in `sources.json`. The original V4 and V5 review records state that the images were downloaded from official manufacturer pages/CDNs, but no reuse license was verified then. On 7 Dec 2026 the owner, Marcos Feliz, stated that he holds the brands' written permissions and keeps the copies («acutorizado, ya los tengo puedes proceder sin problema»; sala note `docs/SALA_CLAUDE_CHATGPT.md`, 2026-12-07). That attestation is recorded in `reuse_rights_clearance` (status `cleared`, app and store use, the exact 384/1024 hashes of each of the nine categories), and the catalog tiles show the photos again. The store-bundle verifier and the EAS production build hook still check this record structurally: if a file changes or the record stops covering its exact bytes, store builds block again. The permissions themselves are not in the repository; the owner keeps them.

The V5 web prototype was reviewed separately. Its QA does not establish Expo/native app, accessibility, or device validation; this native integration requires its own review.
