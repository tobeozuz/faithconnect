# Faith Connect

The app opens at `/`: a grid (Live, Give, Testimonies, Verse of the day, My daily
streak), the feed, and a bottom bar with Home, Churches, Chats, Movies, Settings.
Anyone can look around. Posting, reacting, chatting, watching and joining live
ask people to sign in with Google first.

React, TypeScript, Tailwind CSS, Vite.

    npm install
    npm run dev      # work on it locally
    npm run build    # production site in dist/

## Turn it on for real people
Until step 1 is done, sign-in only asks for a name and everything stays on one device.

1. **Google sign-in and shared data.** In the Firebase console create a project,
   add a Web app, turn on Authentication > Google, and create a Firestore database.
   Under Authentication > Settings > Authorized domains add your site's address.
   Put the six `VITE_FIREBASE_*` values from `.env.example` in Vercel, Settings,
   Environment Variables. Paste `firestore.rules` into Firestore > Rules, publish.
2. **Live now and fresh services.** Create a YouTube Data API v3 key and add it to
   Vercel as `YOUTUBE_API_KEY`. The server function `api/churches.js` uses it.
3. Redeploy.

To make someone a verified host, add `verifiedHost: true` to their record in
`users`. Reported posts arrive in the `reports` collection.

## Where things are
- `src/lib/churches.ts`: the churches. Logos are in `src/assets/logos`; pastor pictures go in `src/assets/pastors`.
- `src/lib/media.ts`: films and songs.
- `src/lib/theme.ts` and `src/index.css`: colour themes.
- `src/config.ts`: giving links, contact email, social links, form address.
- `src/app`: the app. `src/pages`: About, Just curious, Rise, Get involved.

Known limits: photos are shrunk and stored in the record itself. An anonymous
prayer hides the name, but its record still holds the author's account id.

## Deploy
Replace the files in the `faithconnect` repository with these and Vercel rebuilds.
Old addresses such as /signup and /prayer-wall still lead somewhere sensible.
