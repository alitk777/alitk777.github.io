# Alireza Tavakoli

Cinematic online CV: software engineer, software architect, full-stack developer.

The published site is the original eleven-chapter version (the main CV) plus three other takes on the same story: `/v2` The Build, `/v3` Prime and `/v4` Noise to signal. The classic page reaches them from the "Versions" menu in the top bar, from the contact chapter and from the footer. It is a static export of Next.js and is served at [https://alitk777.github.io](https://alitk777.github.io).

On phones all four versions run a lighter path: CSS loops pause in chapters out of view, no glass blur over moving pixels, scroll-linked variables are written only on the layers that read them, and the `/v4` film draws at half rate while it holds still. Larger screens are unchanged. The source and the details live in the `super-cv` repository (`docs/CINEMATIC-CV.md`, "Phone pass").

```bash
nvm use && npm install
npm run dev      # http://localhost:3000
npm run build    # static export → out/
```

Set `NEXT_PUBLIC_SITE_URL=https://alitk777.github.io` when building for production so social previews use absolute image URLs. See `.env.example`.

Every word on the page lives in `content/profile.ts`. Contact buttons appear only after `profile.contact` is filled in.

## Publish

Pushes to `main` build the site and deploy it with GitHub Actions (`.github/workflows/pages.yml`).

One-time setup in the repository settings: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
