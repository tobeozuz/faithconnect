# Faith Connect

Every visit opens with the verse of the day. Closing it leads to the sign-in page,
and only signed-in members see the app. The youngest age is 13. Ages 13 to 17 wait
until a parent or guardian approves from their own Google account (`/parent`), and
have no private chats until 18. `firestore.rules` enforces all of this. Home is a grid (Live, Give,
Testimonies, Verse of the day, My daily streak) with the feed underneath, and a
bottom bar with Home, Churches, Chats, Movies and Settings. About, Just curious?,
Rise, Get involved, Privacy and Terms are open to everyone.

React, TypeScript, Tailwind CSS, Vite.

    npm install
    npm run dev      # work on it locally
    npm run build    # production site in dist/

## Firebase
The live site uses the Firebase project `faith-connect-5eae0` (free Spark plan,
database in Johannesburg). Its public details are in `src/firebaseConfig.ts`.
`firestore.rules` is the source of the access rules: after changing it, paste it into
Firestore > Rules and publish. If the site gets a new address, add it under
Authentication > Settings > Authorized domains, or sign-in will not work there.

## Live now and fresh services
Create a YouTube Data API v3 key and add it to Vercel as `YOUTUBE_API_KEY`, then
redeploy. The server function `api/churches.js` uses it.

To make someone a verified host, add `verifiedHost: true` to their record in
`users`. Reported posts arrive in the `reports` collection.

## Where things are
- `src/lib/churches.ts`: the churches. Logos are in `src/assets/logos`; pastor pictures go in `src/assets/pastors`.
- `src/lib/media.ts`: films and songs.
- `src/lib/theme.ts` and `src/index.css`: colour themes.
- `src/pages/Legal.tsx`: privacy policy and terms. Drafts: get them checked, and
  update them before the app starts using information in a new way.
- `src/config.ts`: who runs Faith Connect, giving links, contact email, social links, form address.
- `src/app`: the app. `src/pages`: About, Just curious, Rise, Get involved.

Known limits: photos are shrunk and stored in the record itself.

## Deploy
Replace the files in the `faithconnect` repository with these and Vercel rebuilds.
Old addresses such as /signup and /prayer-wall still lead somewhere sensible.
