# Faith Connect — MVP

A social app for young Christians: worship, community, and Bible engagement as
natural as scrolling a feed. Built as a ministry, not a business — no ads, no
paywalls, no pay-to-unlock. This MVP covers **Build Order steps 1–3** from the
project brief:

1. **Auth + Profile + Feed** — sign up / log in, editable profile, Instagram-style
   feed with photo/text posts, reactions (🙏 Praying, 🔥 On Fire, ❤️ Blessed, 🙌 Amen),
   and verse-tagging.
2. **Prayer Wall** — post a request (public or anonymous), others tap "Praying for
   this" (counter shown), and the author can mark it Answered, which moves it into
   an "Answered Prayers" section.
3. **Daily Devotional / Verse of the Day** — opens as a modal on launch, shows a
   short reflection + verse + share button, and tracks a day-streak.

Not yet built (next in the roadmap, per the brief's Build Order): Testimonies
Feed, Direct Message, Music + Movies, Giving, and Live + Discovery.

## Runs with zero setup

The app works immediately with **no Firebase project required** — it detects
that no Firebase config is present and automatically uses a local mock backend
(`src/lib/mockBackend.js`) backed by your browser's `localStorage`. This means:

- You can sign up, log in, post, pray, and track your devotional streak right away.
- Data persists across reloads on the same browser, but is **not shared** between
  different people/devices (it's a personal demo/test data store).
- A demo account is pre-seeded: `grace@example.com` / `password123`.

## Running locally

```bash
npm install
npm run dev
```

Then open the printed local URL (usually `http://localhost:5173`).

## Switching to a real Firebase backend

When you're ready for multi-user, persistent data (needed for anything beyond
solo testing), connect a real Firebase project:

1. Go to [Firebase Console](https://console.firebase.google.com/) → **Add project**.
2. In your project, enable **Authentication → Sign-in method → Email/Password**.
3. Create a **Firestore Database** (start in production or test mode).
4. Go to **Project settings → General → Your apps → Add app (Web)** and copy the
   config values.
5. Copy `.env.example` to `.env` and fill in the values:

   ```bash
   cp .env.example .env
   ```

6. Restart the dev server (`npm run dev`). The app automatically detects the
   Firebase config and switches from the mock backend to real Firestore/Auth —
   no code changes needed (see `src/lib/dataService.js`).

### Suggested Firestore security rules (starting point)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    match /posts/{postId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && request.resource.data.uid == request.auth.uid;
      allow update: if request.auth != null; // reactions need broader update access
    }
    match /prayers/{prayerId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && request.resource.data.uid == request.auth.uid;
      allow update: if request.auth != null; // praying counts / marking answered
    }
    match /devotionalOpens/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

(Tighten `update` rules with Cloud Functions or field-level checks before a
public launch — this is a permissive MVP starting point.)

## Project structure

```
src/
  lib/
    firebase.js          Firebase init + isFirebaseConfigured flag
    mockBackend.js        Local/offline backend (default, zero setup)
    firestoreBackend.js   Real Firebase Auth + Firestore backend
    dataService.js        Picks the right backend automatically
  context/
    AuthContext.jsx        Current user state, sign up/in/out
  data/
    verses.js              Verse-of-the-day content bank
  components/
    AppLayout.jsx           Shell: top bar, bottom nav, devotional modal
  pages/
    Login.jsx / SignUp.jsx
    Feed.jsx
    PrayerWall.jsx
    Devotional.jsx
    Profile.jsx
```

## Why it's built this way (for the next build phase)

- **Ministry-first, not monetized**: nothing in this MVP gates a feature behind
  payment — that principle is preserved in every screen, and Giving (when built)
  should stay a separate, optional section per the brief.
- **Backend swap is one env var away**: `dataService.js` means the rest of the
  app never needs to know whether it's talking to `localStorage` or Firestore —
  new features (Testimonies, DMs, etc.) should follow the same `mockBackend` /
  `firestoreBackend` pairing.
- **Mobile-first responsive web**: the layout (bottom tab nav, single-column,
  max-width 520px shell) is deliberately close to a native mobile app's shape,
  so moving to React Native later means porting components, not rethinking UX.
- **Reactions and streaks use simple counters** (no analytics/tracking) —
  consistent with "no ads, no gamified guilt" from the brief (the streak is
  explicitly framed as gentle habit-building, not shame-based).
