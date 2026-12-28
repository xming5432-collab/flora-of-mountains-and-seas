# 花间山海 · Flora of Mountains & Seas

Visual Concept Showcase, Giant Floral Art Voting Wall & Player Wishlist Garden for the cozy healing indie game **《花间山海》(Flora of Mountains & Seas)**.

- **Live Site:** https://flora-mountains-seas.cloud.run
- **Languages:** Bilingual (`EN / 中文` one-click switcher, or `?lang=zh` / `?lang=en`)

## Features

1. **Hero & Waitlist:** Game concept introduction with a real-time wanderer waitlist counter (`I Want to Play · Join Waitlist` / `我想玩 · 加入预约`).
2. **Giant Floral Art Voting Wall:** 4 living topiary concept cards with real-time vote counts, share bars, and toggleable per-user votes (1 vote per concept per user).
3. **The Wishlist Garden:** Player idea feed (`3–280` characters) sortable by **Latest** and **Most Popular**, with toggleable per-user upvotes and author deletion.
4. **Google Sign-In & Firestore Security Rules:** Anonymous visitors can browse freely; Google Sign-In enables joining the waitlist, voting, and planting ideas, backed by two-sided atomic counter checks in `firestore.rules`.

## Local Development & Content Updates

```bash
npm install
npm start          # http://localhost:8080
```

### Mobile waitlist tests

Run `npm ci`, then `npx playwright-core install chromium` and `npm test`.
Set `CHROMIUM_PATH` to use a local Chromium executable instead of downloading one.
Tests intercept all browser requests and use an in-memory Firebase double. No real login,
Firestore writes or running server are needed.

### Content updates

To update the 4 floral concept cards (titles, bilingual descriptions, or image paths) without resetting existing votes:

1. Edit `content/concepts.json` (and place any new images in `public/images/`).
2. Run `npm run seed` to sync text/image fields into Firestore while preserving `voteCount`.
