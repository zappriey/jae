# Order system – setup (about 20 minutes, once)

The order system runs on Google: one Apps Script web app, a **private** Google Sheet (the database) and a **private** Drive folder (designs, quotations, invoices, receipts). Students don't sign in – each order has a private link that is emailed to them. Admins sign in on `admin.html` with a shared admin password.

```
Student                          Website                      Admin (admin.html)
Catalogue → Request a Quote ───► NEW ─────────────────────────► Approve / Don't approve
                                 APPROVED ────────────────────► Upload quotation PDF
Accept (full or 50%) ◄────────── QUOTED  (Decline = cancelled; not answered in time = expired)
                                 ACCEPTED ────────────────────► Upload invoice PDF
Upload receipt ◄──────────────── INVOICED
                                 payment to verify ───────────► Verify (or ask for a new receipt)
"Collect your Product Order ◄─── CONFIRMED  (+ "Balance pending" and email reminders for 50%)
 Confirmation" email             PRODUCTION → READY ──────────► Mark in production / ready
Upload balance receipt ◄──────── (50% only) ──────────────────► Verify balance → Mark completed
```

Use a Google account that MPP Inc owns (not a personal account), so it can be handed over each session.

## 1. Create the private database Sheet

1. In Google Drive, create a **new** Google Sheet named **MPP Inc Orders (private)**.
   - Do **not** use the website content Sheet – that one is readable by anyone with the link.
2. Leave General access as **Restricted**. Share it only with the PICs/admins as Editors.

## 2. Add the script

1. In that Sheet: **Extensions → Apps Script**. Delete the sample code, paste the whole of `Code.gs`, click **Save**.
2. At the top, fill in `CONFIG`:
   - `NOTIFY_EMAILS` – PIC emails for new requests and payments, separated by commas.
   - `SITE_URL` – the website address, e.g. `https://zappriey.github.io/jae/mppinc/` (used for links in emails).
3. Choose **setup** in the toolbar and click **Run**. Allow the permissions (Sheets, Drive, email, triggers).
   - If Google says the app isn't verified: *Advanced → Go to project* (it's your own script).
   - This creates the tabs **Orders, Payments, Activity, Settings**, a private Drive folder, and a daily job at 9 am (expires old quotations, emails balance reminders).
4. Set the admin password: in `setAdminPassword`, type a password of 10+ characters between the quotes, choose **setAdminPassword** and **Run**. Then **delete the password from the code** and click **Save**. To change it later, do the same again.
5. Share the new Drive folder **MPP Inc Orders – private files** with the PICs (optional – admins can open every file from the admin page anyway).

## 3. Publish it as a web app

1. **Deploy → New deployment → Select type: Web app**.
2. Execute as: **Me**. Who has access: **Anyone**.
3. **Deploy**, then copy the **Web app URL** (ends in `/exec`).
4. Open the URL in a browser – you should see `{"ok":true,"service":"MPP Inc order system"}`.

## 4. Connect the website

1. In `config.js`, paste the URL: `API_URL: 'https://script.google.com/macros/s/…/exec',`
2. Upload the website again (commit to GitHub).
3. Test: request a quote with a small PDF → check both emails → sign in at `admin.html` → approve → upload a quotation PDF → accept on the student page → upload an invoice → upload a receipt → verify.

## Day-to-day for admins

- Go to **Admin login** in the website footer (or `…/admin.html`). Sign in with your name and the admin password.
- **Needs action** shows what to do next: review new requests, send quotations, upload invoices, verify payments.
- Put your **bank details on the quotation and invoice PDFs** – the website tells students to pay to the account on those documents.
- **Order settings** (left menu): collection point, opening hours, Maps link, review time shown to students, how long quotations stay valid, how often balance reminders go out.
- **Copy student's link** gives you the student's private order page, e.g. to send by WhatsApp if their email bounced. Share it only with that student.
- Everything is also in the private Sheet: one row per order, every payment, and a full activity history.

## Rules built in

- One quotation per request. If the student declines, the order is cancelled and they must send a new request. If the quotation isn't answered by its *valid until* date, the order closes automatically (status *Expired*).
- A student can withdraw a request while it's under review. Admins can cancel any open order with a reason.
- With the 50% plan, the order shows **Balance pending** until the balance receipt is verified; students get an email reminder every *N* days (Order settings), and the order can't be marked completed until the balance is paid.
- Uploads: PDF, JPG or PNG up to 5 MB (`MAX_FILE_MB`), up to 3 design files. Quotations and invoices must be PDFs.
- Limits: 3 requests per email per hour; 10 wrong admin passwords lock sign-in for an hour; admin sessions last 6 hours.

## Good to know

- **After changing the code:** **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**. The URL stays the same.
- **Email quota:** a free Gmail account can send about 100 emails a day (each order uses roughly 8–10 over its life). For more, use a Google Workspace account.
- **Personal data:** the Sheet and folder hold names, phone numbers and payment records. Keep them shared with PICs only and agree how long to keep them (for example, delete orders older than two sessions).
- **Handover:** transfer ownership of the Sheet, the folder and the script to the next committee, set a new admin password, and update `NOTIFY_EMAILS`.

## Admin accounts and roles

Each admin signs in with their own email and password.

**First time only:**
1. Sign in with your name and the shared admin password.
2. Go to **Settings → Admins & Access** and add yourself as **Super Admin**.
3. Copy the temporary password shown, sign out, then sign in with your email and that password.
4. Choose your own password. The shared password stops working once the first account exists.

**Roles**
- **Super Admin** – everything, including Order settings, the Business Order Form and Admins & Access.
- **Editor** – handles orders and edits the Catalogue, Pages & Text and Organisation Chart.
- **Viewer** – can look but not change anything.
- **MPP4U access** – a separate tick for Editors and Viewers, because MPP4U applications contain IC numbers and family income. An Editor with the tick can also decide applications.

Super Admins can reset a password (a new temporary password is emailed) and disable or enable accounts. At least one Super Admin must stay active. Accounts are stored in the **Admins** tab of the private Sheet – passwords are stored only as salted hashes.

## Pages & Text and Organisation Chart

- **Pages & Text** edits the **Text** tab of the website content Sheet: English and Malay side by side, grouped by page.
- **Organisation Chart** edits the **Committee** tab: add, edit, hide, delete and reorder people, with photo upload.

## MPP4U (welfare)

- Students apply on the website's **MPP4U** page. Each application is saved in the private Sheet's **Welfare** tab, with the student's bank statement (required) and a PDF (MPP Inc letterhead format, in Malay) in its own Drive sub-folder. The PICs get an email with the PDF attached.
- Admins review it under **Admin → MPP4U**: approve with an amount or mark as not approved with a reason. The student is emailed and can see the decision on their private page. The PDF is updated with the decision.
- The figures on the MPP4U page (period, recipients, total), the description, "who can apply", and the open/closed switch are edited in **Admin → MPP4U → MPP4U page content**.
- The PDF uses `assets/img/mppinc-logo-pdf.jpg` from the website (`SITE_URL`). The first time, Google asks you to allow the script to "connect to an external service" – that is only to fetch this logo.
