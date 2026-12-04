# MPP Inc Official Portal – setup guide

The website reads its content from a Google Sheet. Admins update the Sheet; the website shows the changes.
Orders (Request a Quote → quotation → invoice → payment → production) run on a small Google Apps Script with a private Google Sheet as the database – see `apps-script/SETUP.md`.

## What's in this folder

| File | What it is |
| --- | --- |
| `index.html` | The website (Home, Catalogue, About, Terms & Conditions, plus Request a Quote and Track my order) |
| `admin.html` | Admin page for orders: review, quotations, invoices, payments, order settings |
| `config.js` | **The only file you edit**: your content Sheet ID and the order system's web app URL |
| `content.js` | Built-in content, used until the Sheet is connected or if Google can't be reached |
| `app.js`, `orders.js`, `orders-common.js`, `admin.js`, `styles.css`, `admin.css` | How the site works and looks – no need to edit |
| `assets/` | Logos, photos and the two Terms PDFs |
| `apps-script/` | `Code.gs` + `SETUP.md` – the order system (database, emails, files) |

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

## Orders (Request a Quote and Track my order)

Students choose a product in the **Catalogue** and press **Request a quote**. They don't sign in: they get a reference number and a private link to their order page by email, and can also find their order with the reference number and their email under **Track my order** (footer).
Follow `apps-script/SETUP.md`, then paste the web app address into `API_URL` in `config.js`. Until then, the forms ask students to contact MPP Inc instead.

## Photos and PDFs in the Sheet

1. Upload the file to the MPP Inc Drive folder.
2. Share it: **Anyone with the link – Viewer**.
3. **Copy link** and paste it into the `image`, `photo` or `drive_link` column.

The website turns Drive links into image and download links automatically.

**If the cell shows the file name instead of the link** (Google Sheets turned it into a "smart chip"), the website can't use it. Either press **Ctrl+Z** straight after pasting to turn it back into the plain link, or paste only the file ID – the long code between `/d/` and `/view` in the link, for example `1AbC…xyz`. If a photo can't be loaded, the website shows a grey placeholder instead. Image cells can also hold a file path such as `assets/products/jersey.png`.

## Admin login

The footer's **Admin login** link opens `admin.html`, where admins handle orders with the admin password (set in Apps Script).
Website text, products and photos are still edited in the content Google Sheet. The Sheet's old `Documents` rows for forms and the `pay.*` texts are no longer used.

## Good to know

- Changes appear when the page is refreshed; Google can take a few minutes to pass them on.
- If Google can't be reached, the site shows the last content it loaded (or the built-in content) instead of an empty page.
- Never rename a tab or change a column heading (row 1) in the Sheet. To undo a mistake, use **File → Version history**.
