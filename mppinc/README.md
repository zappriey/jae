# MPP Inc Official Portal – setup guide

The website reads its content from a Google Sheet. Admins update the Sheet; the website shows the changes. There is no database or server to run.

## What's in this folder

| File | What it is |
| --- | --- |
| `index.html` | The website (Home, About, Catalogue, Terms & Conditions, Forms) |
| `config.js` | **The only file you edit**: paste your Google Sheet ID here |
| `content.js` | Built-in content, used until the Sheet is connected or if Google can't be reached |
| `app.js`, `styles.css` | How the site works and looks – no need to edit |
| `assets/` | Logos, photos and the two Terms PDFs |
| `apps-script/` | `Code.gs` + `SETUP.md` – receives payment submissions (invoice + receipt) for the PICs |

## 1. Set up the Google Sheet (once)

1. Upload `MPP_Inc_Website_Content.xlsx` to the MPP Inc Google Drive.
2. Open it, then **File → Save as Google Sheets**. Use that new Google Sheet from now on.
3. Click **Share**:
   - General access: **Anyone with the link – Viewer** (the website needs to read it).
   - Add each admin's email as **Editor**. Nobody else should be an Editor.
4. Copy the Sheet ID from its address bar:
   `https://docs.google.com/spreadsheets/d/`**`1AbC…xyz`**`/edit`
5. Open `config.js` and paste it: `SHEET_ID: '1AbC…xyz',`

Read the **README** tab inside the Sheet for how admins edit each tab.

## 2. Put the website online

The site is plain files, so any static host works. Two free options:

- **Netlify** – create a free account, choose *Add new site → Deploy manually*, and drag this whole folder in.
- **GitHub Pages** – create a repository, upload these files, then *Settings → Pages → Deploy from branch*.

You only need to re-upload the website if you change `config.js` or the files in `assets/`. Content changes go through the Sheet.

## 3. Show it in Google Sites

In Google Sites: **Insert → Embed → By URL**, paste the website's address, choose the full-page option and stretch the box to fill the page.

## Payment submissions (Submit Payment page)

Customers upload their invoice and payment receipt on the **Submit Payment** page. The files go to a private Drive folder, the PICs are emailed, and the customer gets a reference number.
Follow `apps-script/SETUP.md`, then paste the web app address into `SUBMIT_URL` in `config.js`. Until then, the page asks customers to email their documents instead.

The bank account text and the verification time shown on that page are in the Sheet's **Text** tab (`pay.account`, `pay.verify`).

## Photos and PDFs in the Sheet

1. Upload the file to the MPP Inc Drive folder.
2. Share it: **Anyone with the link – Viewer**.
3. **Copy link** and paste it into the `image`, `photo` or `drive_link` column.

The website turns Drive links into image and download links automatically.

**If the cell shows the file name instead of the link** (Google Sheets turned it into a "smart chip"), the website can't use it. Either press **Ctrl+Z** straight after pasting to turn it back into the plain link, or paste only the file ID – the long code between `/d/` and `/view` in the link, for example `1AbC…xyz`. If a photo can't be loaded, the website shows a grey placeholder instead. Image cells can also hold a file path such as `assets/products/jersey.png`.

## Admin login

The footer's **Admin login** link opens the Google Sheet. Only people you added as Editors can change anything; everyone else can only view.

## Good to know

- Changes appear when the page is refreshed; Google can take a few minutes to pass them on.
- If Google can't be reached, the site shows the last content it loaded (or the built-in content) instead of an empty page.
- Never rename a tab or change a column heading (row 1) in the Sheet. To undo a mistake, use **File → Version history**.
