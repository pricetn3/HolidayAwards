# IT Team Holiday Awards

A festive voting page for the IT team's five holiday awards, hosted on GitHub Pages. Voters enter their name, light up a string of holiday bulbs as they pick a teammate for each award, then seal their ballot.

Each ballot is saved as a row in a Google Sheet that only you can open. A small Google Apps Script attached to the Sheet receives the ballots and enforces the rules, so nobody can get around them from their browser:

- Anyone with the link can **add** a ballot, but nobody can **read** the Sheet except you.
- **One ballot per name.** A second ballot under the same name (ignoring capitals and extra spaces) is refused.
- Ballots are refused after **Dec 18, 2026, 10:00 AM Eastern**.
- The time on each row is stamped by Google, not the voter's computer.

GitHub Pages is public, so the page contains no teammate names and no secrets. The script URL in the page can only add ballots or check whether a name has voted.

**Honor system:** voters type their own first and last name, and the page can't verify it. It does refuse a second ballot under the same name, and the Sheet shows every name and time, so anything odd is easy to spot.

---

## Setup (about 5–10 minutes)

### 1. Make the Sheet
1. Go to sheets.new to create a blank Google Sheet. Name it **IT Holiday Awards Ballots**.
2. Don't share it with anyone. That's what keeps the results private.

### 2. Add the script
Open the script from the Sheet (**Extensions → Apps Script**), not from script.google.com, so it's linked to the Sheet.

1. In the Sheet: **Extensions → Apps Script**.
2. Delete what's in `Code.gs` and paste in everything from `apps-script/Code.gs` in this repo.
3. If your team isn't on Eastern time, change the `DEADLINE` line at the top (it's in UTC: 10 AM Central is `16:00:00Z`, Mountain `17:00:00Z`, Pacific `18:00:00Z`).
4. Click **Save** (the disk icon).

### 3. Publish the script as a web app
To check it's working afterward, open the web app URL in your browser. You should see `{"ok":true,"open":true}`.

1. Click **Deploy → New deployment**.
2. Click the gear next to "Select type" and choose **Web app**.
3. Set **Execute as: Me** and **Who has access: Anyone**.
4. Click **Deploy**, then **Authorize access** and allow it with your Google account. Google may warn that the app isn't verified. Click **Advanced → Go to (project name)**, since it's your own script.
5. Copy the **Web app URL** (it ends in `/exec`).

"Anyone" only means anyone can *send* a ballot to the script. The script never sends the Sheet's contents back.

### 4. Connect the page
In `index.html`, near the top of the `<script type="module">`, paste your URL between the quotes:
```js
const SCRIPT_URL = '';
```
Until it's filled in, the page shows "Voting isn't connected yet."

### 5. Publish on GitHub Pages
1. Commit and push.
2. In the repo: **Settings → Pages → Deploy from a branch → `main` / root → Save**.
3. In a minute or two, the page is live at `https://<your-username>.github.io/HolidayAwards/`.

### 6. Test it
1. Open the page, enter a test name (for example "Test Person"), vote and seal. A row should appear in the **Ballots** tab.
2. Try sealing another ballot with the same name. It should say that name already voted.
3. Delete the test row before sharing the link.

## Viewing results
Open the Sheet. Each row is one ballot: when it was sealed, who voted, their five picks and any notes.
- To count votes for an award, select that column and use **Data → Column stats**, or add a pivot table (**Insert → Pivot table**, rows = the award column, values = COUNTA).
- Names are typed by voters, so watch for different spellings of the same person when counting.

## If you edit the script later
Use **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**. This keeps the same URL, so the page doesn't need updating.
