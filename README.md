# IT Team Holiday Awards

A festive page that introduces the five IT team holiday awards and sends voters to a Microsoft Form to cast their vote. Each award lights up a bulb on the string as people read it.

The page itself stores nothing and lists no names. Votes, voter names and results live only in your Microsoft Form.

## 1. Create the Microsoft Form

1. Go to forms.office.com and create a new form titled **IT Team Holiday Awards**.
2. Add five **Text** questions, one per award (turn on **Long answer** only for the notes if you add them):
   - The North Star: Who did you turn to when you needed direction?
   - Clutch Elf: Who pulled off a last-minute save this year?
   - Sleigh Team MVP: Who made working together better?
   - Hot Cocoa Award: Who made your workdays warmer?
   - The Snowflake: Whose ideas surprised and inspired you most?
   - Optional: one more Long answer question, "Anything you'd like to say about your picks?"
3. Open **Settings** (the … menu, then Settings) and set:
   - **Only people in my organization can respond**
   - **Record name** (on): this is how you see who voted
   - **One response per person** (on): this is what stops revoting
   - **End date**: Dec 18, 2026, 10:00 AM
   - Leave **Allow respondents to edit their responses** off
4. Click **Collect responses**, choose **Copy link**.

Tip: for consistent spelling (so votes don't split), you can use **Choice** questions with the team's names instead of Text questions. That puts the names inside the Form, which only signed-in coworkers can see.

## 2. Add the link to the page

Open `index.html`, find this line near the bottom, and paste your link between the quotes:

```js
const FORM_URL = '';
```

Until a link is there, the button reads "Voting link coming soon". To change the deadline, edit `CLOSES` on the line below it.

## 3. Turn on GitHub Pages

1. Push this repo to GitHub.
2. In the repo, go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, pick `main` and `/ (root)`, then **Save**.
4. After a minute or two the site appears at `https://<your-username>.github.io/HolidayAwards/`.

Note: GitHub Pages sites are public to anyone with the link, so the page deliberately contains no teammate names.

## Results

In Microsoft Forms, open the **Responses** tab to see counts, who voted, and each person's picks. **Open results in Excel** gives you a spreadsheet you can sort by award.
