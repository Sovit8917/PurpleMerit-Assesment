# Creators.app: Login and Booking flows

Next.js (App Router) + Tailwind CSS v4 + TypeScript. Front end only: no backend, data is mocked and
saved in the browser's localStorage. "Log out" (bottom of the sidebar) resets it.

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
```

`/screens` lists every design state with a direct link, for side-by-side review with Figma.

## Demo inputs

| To see | Do this |
| --- | --- |
| Existing account (password) | Email `aanya@example.com`, any password |
| New account (create password) | Any other valid email |
| Incorrect password | `wrongpass` |
| Incorrect code | `000000` (any other 6 digits passes) |
| Username taken | `admin`, `maya` or `creator` |
| Image too large | A file over 5 MB |
| Upload failed | A corrupt image, or go offline before choosing one |
| Call soon / live | `/dashboard?call=soon` or `?call=live` |

## Where the code differs from, or goes beyond, the Figma file

- **Mobile and tablet:** the file only has 1440px screens. The smaller layouts are our own.
- **Not designed:** Pricing tab, Brands tab, past calls, Messages, Analytics and the other sidebar
  pages, the call lobby. These show a short notice.
- **Small states added:** kebab menu, call details, account menu, extra toasts, empty lists.
- **Inconsistencies between frames:** one version was chosen. The sidebar always shows every item with
  the bordered active style, and Home highlights "Home". "Availability & pricing" with tabs appears once
  availability has been saved.
- **Copy kept as designed:** "2 STEPS + 2 s OPTIONAL", and "03" next to "2 from fans · 2 from brands".
- **Icons** are Phosphor, a close match rather than the exported vectors.
- **Images** were extracted from the export. The sample portraits should be checked for usage rights
  before a public launch.
