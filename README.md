# IT Team Holiday Awards

A festive voting page for the IT team's five holiday awards, hosted on GitHub Pages. Voters enter their name, light up a string of holiday bulbs as they pick a teammate for each award, then seal their ballot.

Votes are stored in Firebase (free). The database rules, not the page, decide who can do what:

| Who | Can |
|---|---|
| Anyone with the link | Add **one** ballot per name, before the deadline |
| Anyone with the link | Never read, change or delete any ballot |
| You, signed in as organizer | See results, notes, and who voted and when; download a CSV |

GitHub Pages is public, so the page contains no teammate names and no secrets. The Firebase "config" you paste in is designed to be public; the rules are what protect the data.

**Honor system note:** the page can't verify that someone typed their own name. It does stop a second ballot under the same name, and the organizer view shows every name and time, so anything odd is easy to spot.

---

## Setup (about 20 minutes)

### 1. Create the Firebase project
1. Go to console.firebase.google.com and sign in with a Google account.
2. **Add project**, name it `it-holiday-awards`. You can turn Google Analytics off.
3. On the free **Spark** plan you won't be charged.

### 2. Create the database
1. In the left menu: **Build → Firestore Database → Create database**.
2. Pick a location near you (for example `nam5 (United States)`), then **Start in production mode**.

### 3. Create your organizer login
1. **Build → Authentication → Get started**.
2. Under **Sign-in method**, enable **Email/Password** (leave "Email link" off).
3. Go to **Users → Add user**. Enter your email and a strong password you don't use anywhere else.
4. Copy the **User UID** shown in the list. You need it in the next step.

### 4. Lock down the database
1. **Firestore Database → Rules**.
2. Replace everything with the contents of `firestore.rules` from this repo.
3. Replace `PASTE_YOUR_UID_HERE` with the User UID you copied.
4. Click **Publish**.

The deadline in the rules is **Dec 18, 2026, 10:00 AM Eastern**. If your team is in another time zone, change the `15` (hours after midnight UTC) in `beforeDeadline()`. Central is `16`, Mountain `17`, Pacific `18`.

### 5. Connect the page
1. **Project settings** (gear icon) → **Your apps** → click the **Web** icon `</>`, name it `awards-page`, and **Register app** (skip Hosting).
2. Copy the `firebaseConfig = { ... }` object it shows.
3. In `index.html`, near the top of the `<script type="module">`, replace `null` in
   ```js
   const FIREBASE_CONFIG = null;
   ```
   with that object, for example `const FIREBASE_CONFIG = { apiKey: "...", authDomain: "...", projectId: "...", ... };`
4. In **Authentication → Settings → Authorized domains**, click **Add domain** and add `<your-username>.github.io`.

### 6. Publish on GitHub Pages
1. Commit and push.
2. In the repo: **Settings → Pages → Deploy from a branch → `main` / root → Save**.
3. In a minute or two, the page is live at `https://<your-username>.github.io/HolidayAwards/`.

### 7. Test it
1. Open the page, enter a test name (for example "Test Person"), vote and seal.
2. Try the same name again. It should say that name already voted.
3. Click **Organizer sign-in** at the bottom, sign in, and check that the test ballot shows.
4. To clear test data before sharing: **Firestore Database → Data**, delete the test documents in `voters` and `ballots`.

## Viewing results
Click **Organizer sign-in** at the bottom of the page. You'll see vote counts per award, the notes, a list of who voted and when, and a **Download CSV** button. You can also browse the raw data in the Firebase console under **Firestore Database → Data**.
