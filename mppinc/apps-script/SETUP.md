# Payment submissions – setup (about 15 minutes, once)

When a customer submits their invoice and payment receipt on the website's **Submit Payment** page:

1. The two files are saved in a **private** Google Drive folder, one sub-folder per submission.
2. A row is added to a **private** "Submissions" sheet, with Status = *New*.
3. The PICs get an email with the details and links to the files.
4. The customer gets a confirmation email with a reference number such as `MPP-261204-001`.

Use a Google account that MPP Inc owns (not a personal account), so it can be handed over each session.

## 1. Create the private Submissions sheet

1. In Google Drive, create a **new** Google Sheet named **MPP Inc Payment Submissions**.
   - Do **not** use the website content Sheet: that one is readable by anyone with the link, and submissions contain personal data.
2. Share it only with the PICs/admins (as Editors). Leave General access as **Restricted**.

## 2. Add the script

1. In that Sheet: **Extensions → Apps Script**.
2. Delete the sample code, paste the whole of `Code.gs`, and click **Save**.
3. At the top of the code, fill in `CONFIG`:
   - `NOTIFY_EMAILS` – the PIC emails, separated by commas.
   - `FOLDER_ID` – leave empty (setup creates a private folder), or paste the ID of an existing private folder.
4. Choose the **setup** function in the toolbar and click **Run**. Allow the permissions Google asks for (Drive, Sheets, email).
   - Google may warn that the app isn't verified – choose *Advanced → Go to project* (it's your own script).
5. A **Submissions** tab now exists in the Sheet. Share the new Drive folder with the PICs too.

## 3. Publish it as a web app

1. **Deploy → New deployment → Select type: Web app**.
2. Execute as: **Me**. Who has access: **Anyone**.
3. Click **Deploy** and copy the **Web app URL** (it ends in `/exec`).
4. Open the URL in a browser – you should see `{"ok":true,"service":"MPP Inc payment submissions"}`.

## 4. Connect the website

1. Open `config.js` and paste the URL: `SUBMIT_URL: 'https://script.google.com/macros/s/…/exec',`
2. Re-upload the website.
3. Make a test submission with a small PDF and check: the email arrives, the row appears, the files open.

## Day-to-day for PICs

- Each new submission arrives by email and as a row with Status **New**.
- Check the amount against the bank statement, then set **Status** to *Verified*, *Needs follow-up*, *Rejected* or *Completed*, and fill in **Checked by** and **PIC remarks**.
- Files are in the private folder, in a sub-folder named after the reference number.

## Good to know

- **Changing the code:** after any edit, **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**. The URL stays the same.
- **Limits:** each file up to 5 MB (PDF, JPG or PNG); at most 5 submissions per email address per hour. Change `MAX_FILE_MB` / `MAX_PER_HOUR` in `CONFIG` (and `MAX_FILE_MB` in `config.js`).
- **Email quota:** Google limits how many emails a free account can send per day (around 100). Each submission uses two (PIC + customer). For more volume, use a Google Workspace account or set `SEND_CONFIRMATION: false`.
- **Personal data:** the Submissions sheet and folder hold names, phone numbers and payment records. Keep them shared with PICs only, and agree how long to keep them (for example, delete records older than two sessions).
- **Handover:** when the committee changes, transfer ownership of the Sheet, the folder and the script, and update `NOTIFY_EMAILS`.
