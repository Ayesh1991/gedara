# Automatic backup: the checklist, stage by stage

Phase 13 (v0.14.0). Every night at 02:30 Gedara copies everything — every record, the photos, receipts
and manuals — into a **"Gedara backups"** folder in your Google Drive. Each backup is **locked**: only
your passphrase opens it. Settings › Backup shows the last backup and has **Back up now**; Attention
warns if a backup failed or is more than 3 days old.

Do the stages in order, staging first. After each **"Send me"**, tell me in the chat what you saw.

| Stage | What | Where |
|---|---|---|
| 1 | A Google "app" for the backup (once) | Google Cloud Console, in the browser |
| 2 | Staging: database, server function, setup | PC terminal |
| 3 | Staging: switch on, Back up now, check it | preview site + PC |
| 4 | Production: the same | PC terminal + GitHub + gedara.vercel.app |
| — | Restore after a disaster | PC terminal |

**The passphrase is the one thing you must not lose.** Without it no backup can be opened, by anyone,
including you and me. Write it on paper and keep it with your important documents (and, if you use
one, in a password manager).

---

## Stage 1 · A Google "app" for the backup (once, ~10 minutes)

The backup signs in to Google as **you**, with a narrow permission: it can see and change **only the
files it creates itself** ("drive.file"), nothing else in your Drive.

1. [ ] Open **https://console.cloud.google.com** and sign in with the Google account whose Drive should
   hold the backups.
2. [ ] At the top, the project picker: choose the project you made for the Bill Scanner (or **New
   project** → name `Gedara` → **Create**, then pick it).
3. [ ] Menu ☰ → **APIs & Services** → **Library** → search **Google Drive API** → open it → **Enable**
   (if it says **Manage**, it is already on).
4. [ ] Menu ☰ → **APIs & Services** → **OAuth consent screen** (it may be called **Google Auth
   Platform**) → **Get started**:
   - App name: `Gedara backup` · User support email: your email → **Next**
   - Audience: **External** → **Next**
   - Contact email: your email → **Next** → tick the agreement → **Create**.
5. [ ] Left menu **Branding** (Google needs these before it lets you publish):
   - App name: `Gedara backup` · User support email: your email
   - **App domain** → Application home page: `https://gedara.vercel.app` · Application privacy policy
     link: `https://gedara.vercel.app/privacy.html` (Terms of service: leave empty)
   - **Authorised domains** → **Add domain** → `gedara.vercel.app`
   - Developer contact information: your email → **Save**.
6. [ ] Left menu **Audience** → **Publish app** → **Confirm**. It must say **In production**.
   (In "Testing" Google ends the sign-in after 7 days and the backup would stop.) Google does not
   need to review the app: the Drive permission it asks for is one Google calls non-sensitive.
7. [ ] Left menu **Clients** → **Create client** → Application type **Desktop app** → Name
   `Gedara backup PC` → **Create** → **Download JSON**. A file `client_secret_….json` lands in
   Downloads. Keep it private (it is not a password, but don't share it).
8. [ ] **Send me**: "Stage 1 done".

---

## Stage 2 · Staging: database, server function, setup

In PowerShell, in the **`gedara-quick`** folder (the Phase 12 folder, not `gedara-handoff`):

1. [ ] Get the new code:
   ```bash
   git pull
   ```
2. [ ] The database (migrations 116–117; type `Y` if asked):
   ```bash
   npx --yes supabase@2.121.0 db push --linked
   ```
3. [ ] The SQL tests (all `ok`):
   ```bash
   pnpm test:db
   ```
4. [ ] The backup's server function on staging:
   ```bash
   npx --yes supabase@2.121.0 functions deploy backup-run --project-ref ebtvpsrehwdxepayqwma
   ```
   And the daily notification function (it now knows the backup warning):
   ```bash
   npx --yes supabase@2.121.0 functions deploy attention-push --project-ref ebtvpsrehwdxepayqwma
   ```
5. [ ] The setup (put your own path to the downloaded file):
   ```bash
   node scripts/backup-setup.mjs staging "C:\Users\DidulaPC\Downloads\client_secret_XXXX.json"
   ```
   - A browser tab opens: choose your Google account → **Continue** / **Allow** (it asks only for
     "files you use with this app"). If Google says the app isn't verified: **Advanced** → **Go to
     Gedara backup**. The tab then says "Gedara backup is connected".
   - Back in PowerShell: type a **passphrase** (at least 12 characters; nothing shows while you
     type), Enter, the same again, Enter. **Write it down now.**
   - It ends with `Done.` It saved the key in the Drive folder **"Gedara backups (staging)"** and a
     copy `gedara-backup-key-staging.json` in this folder.
6. [ ] **Send me**: the last 5 lines of the setup (no passphrase is ever printed).

---

## Stage 3 · Staging: switch on, back up, check

1. [ ] Preview site → **Settings** → **Backup**. The footer says **v0.14.0 · db 117**.
2. [ ] **Automatic backup** → switch **on** → **Back up now**. After about a minute the page shows
   **Last backup: … · … MB · … records in 75 tables**.
3. [ ] In Google Drive → **Gedara backups (staging)**: a file `gedara-xxxxxxxx-YYYYMMDD-HHMM.gbk`, the
   key file `gedara-backup-key.json`, and a **files** folder (photos come over a few hundred a night).
4. [ ] **The restore check** (reads every record back against staging, writes nothing):
   1. In Drive, download the newest `.gbk` **and** `gedara-backup-key.json` into one folder, e.g.
      `D:\Gedara restore check`.
   2. In PowerShell (in `gedara-quick`):
      ```bash
      node scripts/backup-restore.mjs check "D:\Gedara restore check\gedara-xxxxxxxx-YYYYMMDD-HHMM.gbk"
      ```
      Type the passphrase. It ends with **OK: all … rows of 75 tables read back … The backup can be
      restored.**
5. [ ] Leave it on for a night: next morning Settings › Backup shows a **Nightly · OK** line.
6. [ ] **Send me**: a screenshot of Settings › Backup and the last line of the check.

---

## Stage 4 · Production

Only after Stage 3 worked. In PowerShell in `gedara-quick`:

1. [ ] Database to production (type `Y`):
   ```bash
   npx --yes supabase@2.121.0 db push --project-ref ltzlsxupcsamwtgqfejg
   ```
2. [ ] The function to production:
   ```bash
   npx --yes supabase@2.121.0 functions deploy backup-run --project-ref ltzlsxupcsamwtgqfejg
   ```
   And the daily notification function:
   ```bash
   npx --yes supabase@2.121.0 functions deploy attention-push --project-ref ltzlsxupcsamwtgqfejg
   ```
3. [ ] The setup for production (the same client file; choose a passphrase — it may be the same as
   staging's):
   ```bash
   node scripts/backup-setup.mjs prod "C:\Users\DidulaPC\Downloads\client_secret_XXXX.json"
   ```
4. [ ] Merge on GitHub: **Pull requests** → **New pull request** → **base: main** ← **compare:
   claude/quick-spend-home-icon-f45jm7** → title `Phase 13 automatic backup (v0.14.0)` → **Create** →
   **Merge** → **Confirm**.
5. [ ] After 2–3 minutes **https://gedara.vercel.app** shows **v0.14.0 · db 117**. **Settings → Backup**
   → switch on → **Back up now** → **Last backup: …** after a minute.
6. [ ] Do the restore check of Stage 3.4 once with a production backup (it checks against the linked
   project, staging — that is fine: both have the same tables).
7. [ ] Delete `client_secret_….json` from Downloads (you can download it again any time), and keep the
   `gedara-backup-key-*.json` copies somewhere safe (they are locked with the passphrase).

---

## Restore after a disaster

Only if the production database is lost. Ask me first if you can — I'll go through it with you.

1. Make a **new, empty** Supabase project, push the migrations to it (`db push`), and point
   `.env.local` (`VITE_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`) and `supabase link` at it.
2. From Drive download the newest `.gbk`, `gedara-backup-key.json` and the whole **files** folder
   into one folder.
3. Restore (people with the same ids and emails, every record, then every file):
   ```bash
   node scripts/backup-restore.mjs restore "D:\Gedara restore\gedara-….gbk" --empty-project --files "D:\Gedara restore\files"
   ```
   It refuses to write into a project where the household already exists.
4. Point Vercel at the new project, run the backup setup for it, and sign in with the same email as
   before.

## Good to know

- **What is copied:** every table of the household (75 today; new tables are included by
  themselves). Not copied: device and phone keys, push endpoints — devices are paired again after a
  disaster restore.
- **Kept:** the newest backup of each of the last 7 days, of the last 8 weeks and of the last 12
  months; older ones are deleted. Files (photos …) are kept.
- **Cost:** free (your Drive's space; one run a night).
- **If it says "Google Drive sign-in no longer works":** run the setup of Stage 2.5 again (the same
  passphrase: it finds the existing key and keeps it).
- **If it says "Google Drive is full":** free space in Drive (or buy Google One); the next night it
  carries on.
