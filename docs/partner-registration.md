# Partner registration page → Google Sheets

Page: `https://www.abhiyantrisetu.com/join-as-partner`

```
Browser form → /api/partner-registration (this website, on Vercel) → Apps Script web app → Google Sheet
```

The browser never calls Apps Script directly, because Apps Script does not support normal
cross-origin (CORS) requests. Going through our own server avoids that, and keeps the script
address and the shared secret out of the browser.

## 1. Create the Google Sheet (about 5 minutes)

Use the Google account that should own partner data.

1. Open <https://sheets.new>.
2. In the menu, choose **Extensions → Apps Script**.
3. Delete everything in `Code.gs` and paste in all of `infra/partner-sheets/Code.gs`.
4. Open **Project Settings** (gear icon), tick **Show "appsscript.json" manifest file in editor**,
   go back to the editor and replace that file's contents with `infra/partner-sheets/appsscript.json`.
5. Press **Save**. In the function list at the top choose **setup**, then press **Run**.
6. Approve access. Because this is your own private script, Google may show "Google hasn't
   verified this app": choose **Advanced → Go to (project name)**. It asks for Sheets (to store
   registrations) and Drive (to store photos).
7. In the **Execution log**, copy the value after `PARTNER_SHEETS_SECRET=`. Treat it as a password.

The sheet is now renamed and has all five tabs. `setup` is safe to run again; it never deletes data.

## 2. Deploy the web app

1. In Apps Script choose **Deploy → New deployment**, then gear icon → **Web app**.
2. **Execute as:** Me. **Who has access:** Anyone.
3. Press **Deploy** and copy the **Web app URL**. It ends in `/exec`.
4. Open that URL in a private window. You should see `{"ok":true,"service":"abhiyantri-setu-partner-registration",...}`.

"Anyone" only means the address can be reached. Without the secret every submission is refused, and
the address never returns partner data. If "Anyone" is missing, a Google Workspace admin has turned
it off for your organisation.

**When you change `Code.gs` later:** Deploy → **Manage deployments** → pencil → Version: **New
version** → Deploy. This keeps the same URL. "New deployment" would create a different one.

## 3. Connect the website

In Vercel, open the web project → **Settings → Environment Variables** and add for Production (and
Preview, if you test there):

| Name                        | Value                       |
| --------------------------- | --------------------------- |
| `PARTNER_SHEETS_WEBAPP_URL` | The `/exec` URL from step 2 |
| `PARTNER_SHEETS_SECRET`     | The secret from step 1      |

Do not add `NEXT_PUBLIC_` to these names; that would publish them. Then deploy the code. New
variables only apply to deployments made after you add them.

For local testing put the same two lines in `apps/web/.env.local`, then run:

```
pnpm install
pnpm turbo run dev --filter=@setu/web
```

## 4. Check it live

| Test                                              | Expected                                                                   |
| ------------------------------------------------- | -------------------------------------------------------------------------- |
| Register once for each of the 6 partner types     | Success page with an ID such as `AS-GN-20261229-0001`; a new row each time |
| Open the Dashboard tab                            | Counts have gone up                                                        |
| Register again with the same mobile number        | "Already registered" message, no new row                                   |
| Enter mobile `12345` or PIN `123`                 | Red message, cannot continue                                               |
| Add two work photos                               | Links in Portfolio_Links open for you, not in a private window             |
| Open `/join-as-partner?ref=TEST1&utm_source=qr`   | Referral_ID `TEST1`, Acquisition_Source `qr`, a Referral_Tracking row      |
| Temporarily change the secret in Vercel, redeploy | "Was not saved" message, never the success page                            |

Delete the test rows afterwards from Partner_Registrations, Verification_Records and
Referral_Tracking, then choose **Setu Partners → Refresh dashboard**.

Automated tests: `pnpm --filter @setu/web test` runs the real `Code.gs` against an in-memory sheet.

## 5. Using the sheet as a CRM

Reload the sheet once after setup to see the **Setu Partners** menu.

- **Filter** by category, area, date, source or status with the arrows in the header row of
  Partner_Registrations. For Service_Areas use _Filter by condition → Text contains_.
- **Assign** someone: add your team in Field_Executives, then choose a name in Assigned_Executive.
- **Record checks** in Verification_Records using the dropdowns.
- **Approve** with Final_Approval → `APPROVED`, or select a row and use **Setu Partners → Approve
  selected partner**. This issues a Partner_ID (`AS-PTR-00001`) and updates all the tabs.
- **Activate** by setting Registration_Status to `ACTIVE`. That is what Active Partners counts.
- **Export**: set your filter, then **Setu Partners → Export visible rows to CSV**. The file goes to
  the private Google Drive of the person who runs it.
- Do not rename header cells. You may add columns or move them.

**Access:** share the sheet only with named team members, never "Anyone with the link". Anyone with
edit access can see every partner's details and open the script, including its secret.

## 6. Campaign links

| Use                 | Link                                                                      |
| ------------------- | ------------------------------------------------------------------------- |
| Meta ads            | `/join-as-partner?utm_source=facebook&utm_medium=cpc&utm_campaign=gn-500` |
| Opens in Hindi      | add `lang=hi`                                                             |
| A field executive   | `/join-as-partner?ref=EX01` (the Executive_ID in Field_Executives)        |
| A partner referring | `/join-as-partner?ref=AS-PTR-00001`                                       |

Successful registrations land on `/join-as-partner/success`, which you can use as the conversion page.

## 7. If something goes wrong

| Vercel log says                         | Fix                                                                   |
| --------------------------------------- | --------------------------------------------------------------------- |
| `set PARTNER_SHEETS_WEBAPP_URL and ...` | Add both variables, then redeploy                                     |
| `sent HTTP … without JSON`              | Use the `/exec` URL (not `/dev`), with access set to "Anyone"         |
| `said UNAUTHORIZED`                     | The secret in Vercel differs from the one in the Execution log        |
| `said SERVER_ERROR`                     | Apps Script → Executions shows the cause; try **Repair missing tabs** |
| `no reply from Apps Script`             | Google was slow or down; the person can safely press submit again     |

## Where things are

| Part                              | File                                                 |
| --------------------------------- | ---------------------------------------------------- |
| Page, terms, privacy, success     | `apps/web/src/app/join-as-partner/`                  |
| Page sections and form            | `apps/web/src/components/partner/`                   |
| Wording in English and Hindi      | `apps/web/src/lib/partner/copy.ts`                   |
| Choices (categories, areas …)     | `apps/web/src/lib/partner/options.ts`                |
| Fields, validation, sheet mapping | `apps/web/src/lib/partner/form.ts`                   |
| Campaign settings                 | `apps/web/src/lib/partner/config.ts`                 |
| Server route                      | `apps/web/src/app/api/partner-registration/route.ts` |
| Google Sheets backend             | `infra/partner-sheets/Code.gs`                       |
| Tests                             | `apps/web/test/`                                     |
