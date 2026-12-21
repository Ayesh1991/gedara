# Changelog

## 0.15.1 — TV apps open, and Prime Video
- **The app buttons now open the apps.** The Xiaomi TV ignored a request by package name (Home Assistant
  accepted it, nothing happened); the bridge now opens each app by its link (https://www.youtube.com,
  https://www.netflix.com/title, https://tv.apple.com, https://app.primevideo.com). Bridge gedara-home
  0.3.2 (`install.ps1 -HomeAssistant`).
- **Prime Video** joins YouTube, Netflix, Apple TV and Dialog Play (schema 119, migration `home_tv_prime`).
  **Dialog Play** answers no link: its Play Store page opens (Open already selected) and the bridge
  presses OK 3 seconds later, so it is still one tap.
- An app tap now waits for the TV's answer and says so when it fails; the card shows "YouTube",
  "Netflix", "Home screen" instead of Android package names (and never "com.google.android.tv.remote.service"),
  and a long name wraps instead of running off the card.
- **More remote keys:** Settings and channel − / + under the arrows (schema 120, migration `home_tv_keys`). Bridge gedara-home 0.3.3.

## 0.15.0 — Phase 8c: the TV on the House page
- **The living-room TV in Gedara** (Xiaomi Google TV through Home Assistant's Android TV Remote
  integration, over Wi-Fi): on/off, volume − / mute / +, play/pause, the arrow keys with OK, Back and
  Home, and one tap for **YouTube, Netflix, Apple TV and Dialog Play**. The card shows on/off, the app
  in front and the volume.
- **Only those keys and apps** can be sent, checked by Gedara and again by the bridge on the Pi; the
  TV's remote entity never leaves the Pi. A new TV is shown but can't be controlled until the owner
  turns **Control** on (Settings › Devices › Home Assistant); then the owner and Sandeepani can use it.
- Presses go at once and in the order tapped (the limit is now 120 commands a minute for the house).
- Schema 118 (migration `home_tv`), function home-agent-4, bridge gedara-home 0.3.0 (update it with
  `install.ps1 -HomeAssistant`). TV setup: docs/home-assistant/setup.md, Stage G (energy mode
  **Increased**).

## 0.14.1 — Spending insights like the old ledger
- **Change against the period before** on Insights › Spending, at every level (categories,
  sub-categories, products, shops, accounts): "↑ 18 % vs Nov" or "vs the 12 months before". Up is
  amber, down is teal; "new" when there was nothing before; no % when the earlier amount was under
  Rs 100 (no more "▲ 4234 %"). The section total shows it too.
- **% share** of each row in the section total ("4 lines · 37 %").
- **Product card** when you open one product or printed name: Total spent · Purchases · Quantity,
  price per purchase (one point per bill, average shown, linked or not), and the average price at each
  shop, cheapest first ("9 % cheaper"). Each bill line now also shows "@ LKR 80.00" per unit.
- No migration, no new function: one extra small request per screen (the period before).

## 0.14.0 — Phase 13: automatic, encrypted backup to your Google Drive
- **Every night at 02:30** Gedara copies the whole household — every record of every table (75 today,
  new ones included by themselves), the people, and the photos, receipts and manuals — into a "Gedara
  backups" folder in the owner's Google Drive. Schema 117, new function `backup-run`.
- **Locked with your passphrase.** The server holds only a public key: it can lock backups but never
  open them. The private key is locked with the owner's passphrase (PBKDF2, 600,000 rounds) and kept in
  the Drive folder and on the PC. Each backup has a row count and checksum per table.
- **Narrow Google access:** "drive.file" — Gedara sees only the files it made.
- **Kept:** the newest of each of the last 7 days, 8 weeks and 12 months. Photos go once, a few hundred
  a night until all are there.
- **Settings › Backup** (owner): switch, last backup (size, records, tables), files in Drive, next run,
  **Back up now**, the last 14 runs with the reason when one failed. Attention says "The automatic
  backup isn't working" (failed, or nothing for 3 days); the monthly export reminder stays only while
  automatic backup is off. Settings › Export is unchanged.
- **Restore on the PC** (`scripts/backup-restore.mjs`): `open` (unlock and verify), `check` (every row
  read back by the database as its table's row, nothing written), `restore` (a new empty project: the
  people with the same ids, every record exact, the files). One-time setup: `scripts/backup-setup.mjs`.
  Guide: docs/backup.md.
- Quick spend's database test no longer has setup lines the staging test runner would count as checks.

## 0.13.2 — Quick spend: type an entry, and litres for petrol
- **Type an entry** (the keyboard button at the top of Quick spend): "tuk 350", "tea 100 canteen", "බස් 60",
  "kiri te 120", "kottu 950". Fixed rules, no AI: your own tile names first, then words in English, Singlish
  and Sinhala for each starter tile. Words left over become the note. It shows what it understood before you
  press Enter; a big amount asks for a second Enter, like the second tap on a tile. An amount it can't place
  goes on the pad for one tap on a tile.
- **"+ L" after a Petrol entry** (also under Today → the entry): the litres go onto the entry and Gedara
  works out the price per litre (shown at once, e.g. "LKR 360.00 per litre"). Online, once it was sent.
- Housekeeping: the barcode test reads its decoder from the installed package (it no longer needs the
  internet); the database types were checked against schema 115 table by table (no change needed).

## 0.13.1 — Quick spend lines up on the iPad
- **Quick spend on the iPad**: today's list and the number pad sit together in one block at the bottom of the
  screen, tops and bottoms in line; the list is as tall as the pad and scrolls inside. On the 13-inch iPad Air
  the list floated at the top and the pad at the bottom. Phones unchanged.
- Browser test for Quick spend: reads the saved entry back in plain steps (an entry links to an account twice,
  which the earlier query tripped over), deletes from Today, and tests Undo on a fresh entry.

## 0.13.0 — Photo by scan, and "Used" for things
- **Photo by scan**: on the PC and the iPad, a thing's or product's photo space has a small QR in its upper-left
  corner (tap it for a bigger one). Scan it with **Scan** in Gedara on the phone: the item opens with the camera
  already running; one tap on the shutter saves the photo (WebP 1600 px + 320 px thumb, as always) and the PC
  shows it within seconds, without a reload. Retake, the phone's camera app and the gallery are one tap away.
  A new photo replaces the old one. Viewers can't add photos; a valuable thing's photos stay the owner's.
  On Android Chrome the photo is a full-resolution still; elsewhere (iPhone) a 1080p frame.
- **Used** (Things): for a small thing used up in building something you still have. Pick the day and, if you
  like, what it went into ("Book rack, living room"). It leaves the list, is worth 0 from that day (months owned
  stop there), gets no warranty / service alerts, Ask leaves it out, and its history says "Used in Book rack".
  Undo for 8 s, and **Not used — bring back** on its page any time. Given away / thrown out stays under Sell.
- Schema 115 (`asset.status` `used`, `gone_on`, `gone_note`; `attachment` in Realtime).

## 0.12.3 — Bin scanner: a distance sensor, and a light that comes on only when it helps
- **How it watches → Distance sensor + light**: a VL53L0X or VL53L1X (the "VL53L0/1XV2" board comes with either; the scanner detects which) measures how far the pack is with its own laser, so
  dark, white and shiny packs and the room's light make no difference. It sees a pack 40 ms after it arrives
  and the read starts at once; the session ends as soon as the pack leaves. It learns the empty view (wall,
  bin lid) and re-learns it if something is left there for a minute. Wiring: docs/bin-scanner/pins.md
  (shares the OLED's D21 / D22; GPIO1 → D35, XSHUT → D23). Schema 114, scanner firmware 0.2.0.
- **White LED → Auto** (new default): it reads without the LED first and lights it after a learned wait
  (0.4–1.2 s), or at once at the hours it has learned the kitchen is dark; every 8th pack it tries without
  again. Also Always and Off. **A pack counts within** 12–40 cm.
- The screen coaches: "A little closer" / "A little further". Serial `tof` shows distance, the empty view
  and what it learned. A missing sensor falls back to the reader's own sensing and is retried every minute.

## 0.12.2 — Bin scanner: link barcodes with # Check
- Products from scanned bills have no barcode. Press **#** on the scanner and scan their packs: a barcode
  Gedara doesn't know is only **linked** (nothing is used or added). The scanner says "Link it on your phone";
  the phone's pop-up opens **Link this barcode**.
- The link sheet now **suggests** the product: products with no barcode yet first, ranked by the name Open Food
  Facts knows for the barcode, or else the newest products in stock without one. Its pack size fills in
  "one scan means" when it fits (g / ml). Scanner firmware 0.1.3 (screen text only). No database change.

## 0.12.1 — Bin scanner: an IR sensor and a white light for a dim kitchen
- **"IR sensor + light"** (Settings › Devices › the scanner › How it watches): an IR obstacle sensor tells the
  scanner a pack is in front; a 1 W white LED lights it and the reader is told to read. Works the same in a dark
  kitchen. Schema 113, scanner firmware 0.1.2. Wiring: docs/bin-scanner/pins.md (IR OUT → D34; LED through a
  2N2222 on D19, from 5 V with a 4.7 Ω 1 W resistor).
- The light protects itself: at most 4 s per pack, off the moment a code is read, and about 15 s in any minute
  (after that it still reads, without the extra light). A sensor covered for 15 s is ignored until clear. A pack
  the sensor misses: press any number or letter key to read once with the light. "Light the pack" can be
  switched off.
- Scanner Serial Monitor: `lamp` (LED wiring test, 1 s) and `near` (does the IR sensor see something).

## 0.12.0 — Phase 12: Quick spend, a cash expense in five seconds; search on Places
- **Quick spend** (`/quick`): type the amount on a big pad, tap one tile, saved. Paid from your own cash
  wallet, now, by you; a note, another date or another account can be added afterwards (tap it under
  Today → Fix). "Saved" with Undo for 8 seconds, and today's entries underneath. They are ordinary
  expenses everywhere else (Money, Insights, budgets, Ask). Schema 112.
- **Its own icon**: a second installable icon (gold bolt, "Quick spend", `quick.webmanifest`) on Android,
  iPhone and iPad, and a **Quick spend** shortcut on the Gedara icon (press and hold, Android). Also on
  Home, in Money and in Ctrl+K. Steps per device: docs/quick-spend.md.
- **Tiles**: Three-wheeler, Bus, Tea, Short eats, Meal, Petrol, Vendor, Parking, Other (and hidden: Train,
  Water, Pharmacy, Donation, Gave cash), each on our real categories. The most used at this time of day
  come first; a tile used with the same amount comes back as a one-tap favourite ("Tea 100"). Each person
  adds, renames, reorders and hides their own.
- **No signal, no problem**: entries wait on the phone (amount, tile, time only) and are sent later, in
  order, counted once (each has its own id; a resend is a replay). An expired login loses nothing: they
  wait for the same person to sign in. All waiting entries go in one request.
- **A wallet each**: "Cash" becomes "Cash — Didula" (history kept); Sandeepani gets "Cash — Sandeepani"
  when she first opens Quick spend. **Gave cash** moves cash between the two.
- **Typo guard**: above Rs 5,000 (or five times a tile's usual) the tile asks for a second tap; Rs 200,000
  is the limit. **Weekly cash check** (after five entries): "Cash — Didula should be Rs 3,200. Right?"
- A scanned bill paid in cash with the same total as a quick entry (±1 day) offers "Keep the bill".
- **Places search**: by name and path, and by what is kept there (things and pantry items, Sinhala names
  too). Valuable places stay the owner's alone.
- Diagnostics shows Quick spend's measured speed on this device.

## 0.11.1 — Bin scanner: a keener reader, and devices that survive a silent router
- **How keenly it senses a pack** (Settings › Devices › the scanner): Normal / High / Highest. In a dim kitchen
  the reader woke late or not at all; Highest makes it react to much smaller changes. The lamp still lights
  only while it reads and each read is shorter (2 s), so the reader doesn't wear out faster. Schema 110,
  scanner firmware 0.1.1 (new scanners start on High).
- The scanner uses public name servers (8.8.8.8 / 1.1.1.1) when the home router's doesn't answer. On 11 Nov the
  router refused every lookup and the scale, speaker and Home Assistant bridge all went offline until it was
  restarted; the scanner now carries on by itself.
- "2 packs left" instead of "2 pack left" for products counted in packs, bottles, cans … (app and scanner screen).
- Scanner Serial Monitor: `buzz` (which kind of buzzer, and is it wired) and `sense <a> <b>` (try sensitivity numbers).

## 0.11.0 — Phase 11: Bin scanner, the pantry counts itself at the kitchen bin
- **Bin scanner**: a small barcode scanner next to the kitchen bin (ESP32 + GM861S reader + keypad + OLED +
  buzzer). Show the empty pack to it on the way to the bin: an instant tick, the screen says
  "Highland Yoghurt · 5 left", and one is recorded as used. When the last one goes, the product is put on the
  shopping list. No phone needed. Schema 109, new function `scanner-ingest`.
- **Keys**: A Used (the everyday mode; it always falls back to it after 30 s, so a pack scanned at the bin can
  never add stock by mistake) · B Add (B twice = 5 minutes, for stocking a cupboard) · C Opened · D Waste ·
  # Check (look, change nothing) · * undo the last scan · numbers = how many. Each mode looks and sounds different.
- **Used, the smart way**: pieces −1; a pack with a size is finished (an opened pack is emptied, a part-used
  pack loses its rest, otherwise one pack size); a product that lives in a kitchen-scale jar is moved into the
  jar instead of being counted twice; nothing in stock → on the shopping list.
- **Add and bills live together**: Add right after a bill for the same product waits for your yes; a bill that
  arrives after Add doesn't count those packs twice (a note with Undo says so).
- **Pantry › Bin scanner**: "Needs you" (barcodes to link once: the waiting scans are then applied; Add after a
  bill; scans kept while paused) and recent scans with Undo. Pop-ups with Undo on every screen (per device).
- **Settings › Devices › Bin scanners** (owner adds; the key is shown once, only its fingerprint is kept): health,
  sound and quiet hours, how the reader watches (senses movement / always / after a key), keypad cable, pause /
  resume, "undo everything since", firmware updates from the website, and the scanner's own log.
- **Safety**: the scanner can only use, add, open, waste, check and undo its own last scan, in its own household.
  Scanned text is treated as untrusted (96 plain characters, shown as text). Limits pause a scanner that scans
  too much (20 a minute, 150 packs a day, 50 added a day) and alert the owner at once.
- Works without Wi-Fi: scans are kept on the scanner and sent later, in order, each counted once. It calls the
  server only when something is scanned, on # and every 30 minutes (about 0.2 MB of logs a day).
- Kitchen scale: its updater, log buffer, certificates and sequence numbers moved to `devices/shared` (shared
  with the scanner). No change in behaviour; the scale does not need a new firmware.
- Guides: docs/bin-scanner (parts, pin-by-pin wiring, setup, staged checklist, troubleshooting).

## Unreleased — schema 104: deleting an account no longer trips over a shop memory
- Deleting an account failed ("merchant_memory_check") when Gedara remembered a shop only by that account
  ("this shop is paid by the Seylan card", no category). That memory is now forgotten with the account; a
  shop that also has a category keeps it. Migration 104, no app change (found by the money e2e cleanup).

## 0.10.1 — Ask Gedara: the emergency stop can't be mistaken for a setup step
- Settings › Ask Gedara no longer shows the emergency-stop command; it says the switch at the top is all you
  need. When the emergency stop is on, the owner sees a red card saying so, with the exact command that ends
  it. The "stopped" message on the Ask page says the owner can end it there.

## 0.10.0 — Phase 10: Ask Gedara, questions in plain words answered from your own data
- **Ask Gedara**: type a question in English or Sinhala — on Home, on the Ask page, or with Ctrl+K — e.g.
  "How much did we spend on fish since June?", "What's due this month?", "Where is the drill?", "When does the
  Toyota instalment end?", "What runs out this week?". The answer is short, shows the numbers it used and links
  to the page they came from; when the data isn't there it says so. It only reads: it can't book, change,
  delete, move stock or control a device.
- **The AI never sees your data.** It only reads the question and picks which of Gedara's 9 fixed read-only
  questions to run (spending, bills, what's due, instalments, where is it, pantry, balances, budget,
  warranties). Gedara runs them itself with the asker's own login and fills a fixed sentence, so every number
  comes from the database and a shop name can't trick the AI. Groq answers first (free, keeps nothing), OpenAI
  when Groq is busy; Gemini is never used for Ask.
- OTPs, passwords, card or account numbers and code-like numbers in a question are stopped before anything is
  sent; e-mail addresses are masked. House data (doors, windows, people) and bank SMS are never part of an answer.
- **Settings › Ask Gedara** (owner): off by default; questions per person per day (default 20); this month's
  AI cost, shared with Matching under the same US$0.90 cap. Questions and answers are not kept — only counts.
  Emergency stop: `node scripts/ask-switch.mjs prod off`.
- **Valuables**: the owner marks a thing or a place "Valuable" on its page. Others still see a valuable thing,
  but not where it is kept, its photos or receipts ("Kept in: private"); a valuable place (the safe) and
  everything inside it is the owner's only. Ask never shows valuables, not even to the owner.
- Accuracy (docs/ask-accuracy.md): 64 of 66 real questions right on prod data (97 %), Sinhala 9 of 10,
  16 of 16 held-out questions.
- Hardening (migration 102): the AI cost of a question is recorded with a one-time secret only the function
  holds, so nobody can write it down as 0; a plan whose cost can't be recorded isn't returned. Every way of
  changing stock, things or places (not only Move) refuses someone other than the owner when it touches a
  valuable place, including a new thing created there and a stock movement on a lot there (migration 103).
  Migrations 98–103 (schema 103), function `ask-gedara-3`.

## 0.9.19 — Log diet: the speaker and the house bridge log ~8× less
- Supabase's free **Log Ingestion** (1 GB a month) was running out: the music speaker and the Home Assistant
  bridge each made ~7 logged requests every 25 s, day and night (~40 MB a day together).
- `media-agent-4` and `home-agent-3` now talk to the database directly, so their waiting is no longer
  logged by the API gateway (a short `{"db":"direct"}` in the function's health check shows it). If that
  path fails they go back to the old one for a minute.
- Speaker **gedara-media 0.2.3** and bridge **gedara-home 0.2.1** wait 55 s per request instead of 25 s
  (run `install.ps1 -Music` and `install.ps1 -HomeAssistant` again, after the functions are deployed).
  Taps still arrive in about a second.
- Speaker and bridge count as online for 150 s after they were heard from (was 90 s); the device status on
  the Settings pages refreshes every minute (was 30 s), the mini player's every 2 minutes.

## 0.9.18 — Phase 8b: house alerts on your phone, the house log, and sensors
- **House alerts** (Settings › Notifications › House alerts), each person their own: a notification when a
  door or window opens (Off / Always / Only at night), and when someone is detected. One per opening
  (openings within 2 minutes count once), people at most every 10 minutes per sensor. They come from
  Gedara, so they work when the Home Assistant phone app doesn't.
- **House › Log**: every door and window (opened 21:54:33 → closed 21:55:10 · 37 s), every person detected,
  the other ESP binary sensors and the sensor values, with Home Assistant's own times; by day, filtered by
  kind, room and day. A year kept (sensor values 90 days).
- **People and sensors on the House page**: "Someone here" / "No one · 21:54", temperatures and humidity,
  dark detection. Only from ESPHome devices, so the camera's motion alarms never appear.
- Settings › Devices › Home Assistant: **Log** and **Alert** per entity; disconnecting the bridge now also
  removes what it reported (the log keeps its history).
- Bridge **gedara-home 0.2.0** (run `install.ps1 -HomeAssistant` again): people and sensors batched every
  30 s, sensor values every 5 min or when they move. Migrations 96–97 (schema 97), function `home-agent-2`.

## 0.9.17 — Learned-name lines already suggested are booked by themselves too
- With "Bill line → product" switched on, the run now books every waiting pantry line whose printed name
  you taught, including lines whose suggestion was already open from an earlier run (the suggestion step
  skips unchanged ones, so 0.9.16 missed them; on prod: "Green Chilies" → Green Chillies).
- Function `match-agent-15`; no migration.

## 0.9.16 — Gedara books certain kinds by itself; Money › What changed
- **Booking by itself, per kind, only when proven.** Settings › Matching › "Booking by itself" lists six
  certain kinds: alert → bill already entered, transfers between your accounts, notes, category from a
  payee's receipt, category you taught for a shop, bill line → product (learned name). Each shows its
  record on your own past bookings (every run replays the rules on the decided alerts of the last 120
  days as if they were new). A switch unlocks at ≥ 99 % right on ≥ 20 cases; the owner turns it on. A
  kind whose record later drops pauses by itself; "Stop all" turns everything off.
- The twice-daily run and "Check now" book the switched-on kinds with the same database functions a
  person uses, acting as the owner for that step only; never an AI answer, never a fix to past bookings,
  a top-up, refund or loan, an estimated foreign amount or an alert whose account is unknown; at most 50
  per run. No extra function calls or logs.
- **Money › What changed** lists every booking by run, with **Undo** (the entry goes, or the bill moves
  back to "to be matched", or the note / line waits again — and Gedara never books it by itself again)
  and **Looks right**. Attention (and the morning push) shows "N things Gedara booked (not looked at yet)".
- Two "Check now" in the same second can no longer both start a run (a per-household lock).
- Table `match_autobook` with the household's RLS, included in the export; `match_setting.auto`,
  `auto_record` (migration 95, schema 95). Functions `match-agent-14`, `attention-push-5`.
- On prod today: notes 103 of 103, receipt categories 23 of 23 and learned-name lines 67 of 67 qualify;
  bills 23 of 24, transfers 56 of 62 and shop categories 49 of 54 do not yet.

## 0.9.15 — Money › Instalments
- **A snapshot of every card instalment plan and loan**: this month's total, each plan's "7 of 12", next
  and last date and what is left; for a loan, what is still owed, the next instalment's interest /
  principal split (reducing balance, monthly rate = yearly ÷ 12) and the interest still to pay; and when
  the monthly total drops as plans end.
- **Add plan** takes a statement line as it reads ("Toyota Lanka <7/12> 09/10/2026 6,470.72"): the latest
  instalment number, of how many months, its date and the monthly amount. For a loan, the amount and the
  yearly rate — Gedara shows the bank's instalment for them to check (Rs 2,000,000 at 12 % for 60 months
  = Rs 44,488.90). People's "…-months instalment plan … created" alerts are offered as plans.
- Plans are reference only: nothing here moves money. Table `instalment_plan` (migration 94, schema 94)
  with the household's RLS; included in the export.

## 0.9.14 — Tap & Pay links to its scanned bill; "counted twice" in Check past bookings
- **The inbox links a BOC Flex Tap & Pay alert to its scanned bill** waiting in "Card — to be matched"
  (same amount, ±2 days) and moves the bill to the wallet, as it already did for card charges.
- **Check past bookings: "counted twice"** — a card charge or Tap & Pay alert saved as its own expense while
  the scanned bill of the same purchase waits in "to be matched" or already sits on the same account → Fix
  keeps the bill with its items, removes the alert's entry and links the alert to the bill, in one step
  (rpc_sms_relink, migrations 92–93, schema 93). On prod: 13 purchases, Rs 54,378.69 of spending counted
  twice (Cargills, Scope Cinemas, Skytronic, NW Logistics / Lanka IOC, Senkada, Gunasekara …).
- Function `match-agent-13`.

## 0.9.13 — Loans entered as owed; an entry can change its type
- A loan's starting balance and Reconcile take **what is owed**. They used the card rule ("available
  credit") because a loan has a limit too, so 0 meant "the whole loan owed" — and with the payout booked
  on top, the BOC loan showed Rs 4,000,000 owed instead of Rs 2,000,000. A loan now shows "Rs X owed of
  the Rs Y loan" in a calm colour.
- **Edit** offers Expense / Income / Transfer for a plain entry, so a bank debit booked as spending can
  become a transfer (e.g. a debt repaid to a person, kept in an "Owed to …" loan account). Entries whose
  lines feed the pantry or Things keep their type.
- No database or function change.

## 0.9.12 — Transfers between your own accounts; card payments paired more carefully
- **The inbox pairs money moved between your own accounts**: a "… Transfer Debit" on one bank / wallet /
  cash account and a "… Transfer Credit" of the same amount (+ up to Rs 50 fee) on another within 36 h →
  one transfer (not a salary deposit, not the loan paid out).
- **Check past bookings: "money moved between your own accounts"** — booked as spending on one side and
  income on the other (or one booked, one waiting) → Fix removes those entries and makes one transfer with
  both alerts (rpc_sms_rebook). On prod: Rs 200,000, 110,000 and 100,000 from ··708 to Savings, Rs 45,000
  back — Rs 455,000 of invented income and spending.
- A booked transfer debit is now paired with the closest card payment that has no debit of its own: a
  nearer one that already has its debit no longer hides it (on prod two of the three Rs 50,000 card
  payments paid from ··708 were missed this way). Copies of an alert are never used as payments.
- Function `match-agent-12`; no database change.

## 0.9.11 — Check past bookings: paid from the other account, the same alert twice
- **Paid from the other account:** a card payment booked as a transfer with no bank debit behind it,
  while a debit of the same amount (+ up to Rs 50 fee) waits on another account within 48 h → Fix moves
  the transfer to that account, links the debit and books the fee (rpc_sms_rebook). On prod: three
  Rs 50,000 card payments booked from Savings that ··708's CEFT Rs 50,025 paid.
- **The same alert twice:** same sender, kind, amount and balance within a month (a bank's double send, or
  a backup's copy days later). A copy booked as its own entry → Fix removes that entry and marks the copy
  seen, in one step (rpc_sms_drop_duplicate, migration 91, schema 91); a waiting copy → marked seen. On
  prod: the Rs 20,000 BOC card payment, the Rs 25,000 Sampath payment, and three Sampath card charges.
- A Star Points shop note still explains a Cargills payment but no longer sets or changes its category
  (it names the shop, not what was bought).
- Function `match-agent-11`.

## 0.9.10 — The accuracy report counts only the latest test
- Rows from an earlier test whose items are no longer tested (e.g. the CEFT debits rebooked as card
  transfers) were still counted against the AI. The report now uses only the latest test: the rows saved
  within 6 hours of the newest one (migration 90, schema 90). Nothing is deleted. On prod: bank alerts AI
  73 % exact / 88 % main category (was shown as 70 % / 80 %), bill lines 96 %.

## 0.9.9 — Phase 9b.2 fix: wallet top-ups only from clean balance gaps
- On prod data the balance check would have proposed about 45 "top-ups": Rs 5 ATM fees, transfers plus a
  fee whose debit alert is missing (Rs 25,025, 50,125 …) and alerts that arrived out of order. A gap now
  counts only when it is whole hundreds, the alerts on both sides agree with the balance (fee-sized gaps
  aside) and it falls while the wallet is in use. On prod: 6 proposals, Rs 30,700 from BOC Savings.
- BOCONLINE "You have received LKR … from …" is read as money into the wallet (parser v5).
- Functions `match-agent-10`, `sms-ingest-6`; no database change.

## 0.9.8 — Settings › Devices shows both phone filters
- For a phone set up earlier, Settings › Devices showed only the new OTP text filter; the sender filter
  (now with BOCONLINE, SAMPATHTXN and the payees) appeared only while adding a new phone. The card
  "Filters for the phone" now shows both, each with a copy button.

## 0.9.7 — Phase 9b.2: BOC Flex Tap & Pay and the wallet
- **BOCONLINE is read.** "Your Tap & Pay transaction of LKR 2252.00 from XXXX3399 at GUNASEKARA & COMPANY
  was successful. Ref: VC_…" is a payment from the BOC Flex wallet; "New account seen" offers **BOC Flex
  ··3399** as a wallet in one tap. The shop name goes through the usual rules (and Star Points' Cargills note).
- **OTPs stay out.** BOCONLINE's own reference ("Ref: VC_7760QQS8") is explained for that sender only and
  only with letters in it; every BOC Flex OTP (fund transfer, new payee, limit change, wallet transfer) is
  dropped by its words, in the app and in the database (migration 89). The phone's text filter keeps them
  on the phone. The AI guard now checks a text's whole length before shortening it.
- **Wallet top-ups send no SMS**, so the bank balance tells: when a BOC account's "Balance available" falls
  more than its alerts explain, Check past bookings proposes "probably a top-up of BOC Flex ··3399" and Fix
  books the transfer (only with exactly one wallet; never "sure").
- Settings › Devices adds BOCONLINE to the sender filter. Database: migration 89 (schema 89); functions
  `sms-ingest-5`, `match-agent-9`.

## 0.9.6 — Phase 9b.1 fix: suggestions whose reason is gone are cleared
- A bank-alert suggestion now stays open only while a matching run still stands by it. One whose reason
  has gone (evidence that no longer pairs, a category now remembered, a bank text that names no shop)
  goes stale at the next run — e.g. the leftover "Cargills → Other grocery" on the Rs 50,000 transfer of
  21 Oct, made by the shop-note rule fixed in 0.9.4. Function `match-agent-8`; no database change.

## 0.9.5 — Phase 9b.1 fix: a bank alert's line is the whole bill, not a pantry item
- A bank alert saved as a Grocery expense gets one line named after the shop. It inherited Grocery's
  "goes to the pantry", so Needs you offered it a product; one Yes on prod linked a Cargills alert to
  Carrot and taught "cargills foodcity …" → Carrot, which came back as a 99 % rule for other Cargills
  alerts. Now such a line is made as not-pantry, a product can't be linked to it, its shop name is never
  learned as a product name, and the matcher leaves it out of pantry questions and the accuracy test.
- Repair (migration 88, schema 88): bank-alert lines that never fed the pantry lose their product (no
  stock was ever made for them), the names learned from them as products are forgotten, and their open
  product suggestions are dropped.

## 0.9.4 — Phase 9b.1 fix: Star Points shop notes only confirm the same shop
- A Star Points "transaction at Cargills" note is a loyalty card, not a payment: it now explains only a
  card charge within 30 minutes **that names the same shop**. On prod data it had also "explained" a fuel
  charge, a Havelock City charge and a Rs 50,000 transfer made around the same time.
- "Check past bookings" (and the honest accuracy test) treat a main category and one of its own subs as
  agreeing (Grocery vs Grocery › Other grocery); only a different category is a contradiction.
- On the prod data the list is now: 7 card payments booked as spending → transfers, and SLT Rs 3,400
  booked as Other → Internet. Function `match-agent-7`; no database change.

## 0.9.3 — Phase 9b.1 fix: Star Points shop notes no longer block an SMS import
- Star Points' "transaction at Cargills Rewards on …" names a shop and a time but no amount. The database
  only let `unknown` alerts go without an amount, so this note was refused — and with it the whole batch of
  up to 200 alerts it was sent in ("Couldn't send the alerts"). Notes (`info`) may now have no amount;
  money alerts still must have one (migration 87, schema 87; tested).
- The import's "left out" counts include payee notices again (`sms-ingest-4`).

## 0.9.2 — Phase 9b.1: evidence before guesses
- **Payees' own messages are read:** SLTBILL, LECO BILL, SLT-Mobitel, Dialog (5555) and Star Points
  confirm a payment ("Your bill payment Rs.3400.00 has been received", "activated the Rs.198 … plan",
  "reload of Rs. 198.00 made on 20/10/2026 18:20:50", "transaction at Cargills Rewards on …"). They are
  a new kind, *receipt*: they never become money themselves; anything else from these senders (ads,
  quota notices) is left out. Sampath savings ··1110 and FD ··2229 (SAMPATHTXN) are read too.
- **Evidence first:** a bank debit or card charge of the same amount (or up to Rs 50 more: a fee) within
  36 h of a payee's confirmation is that payment; the payee sets the category (SLT bill → Internet,
  Mobitel / Dialog → Mobile & telephone, LECO → Electricity, Cargills → Grocery; changeable in Settings ›
  Matching). Then Gedara's rules; then **your past choices** — only when at least three agree and none
  disagrees, never "sure"; the AI last. Alerts that name no shop ("CEFT Transfer Debit") are never sent
  to the AI and no longer reuse a single remembered choice.
- **Check past bookings** (Needs you): bookings the evidence contradicts are listed. A CEFT debit booked
  as spending while the card it paid shows the payment (Rs 25,025 vs Rs 25,000) → **Fix** makes it a
  transfer to that card plus a Rs 25 fee in one database step, both alerts linked; a booked category a
  payee's confirmation disagrees with → Fix changes it. **Keep** leaves it. Nothing changes without a tap.
- **Honest accuracy:** the test counts answers confirmed by evidence, leaves out choices the evidence
  contradicts (they are in Check past bookings) and keeps "no shop named" alerts apart from the AI's
  score; it also shows main-category accuracy.
- OTP rule unchanged and re-tested: year-first dates (2026/09/22), a single-X mask (X2229) and Sampath's
  fixed closing line "Get protected -Do not Share OTP" are explained; a currency word must stand on its
  own ("offers. 482913" is not "Rs 482913" — a gap found by the new tests); SAMPATHTXN's own references
  are allowed for that sender only. Every corpus OTP is still dropped, also "as if from SAMPATHTXN".
- Database: migrations 85 (`sms_is_secret_from`, kind `receipt`, `payee_category` + `rpc_payee_category_save`)
  and 86 (`rpc_sms_rebook`, tasks `sms_rebook` / `sms_recategorise`, bundle gains bookings and the payee
  map, accuracy view gains evidence columns), schema 86; functions `sms-ingest-3`, `match-agent-6`.

## 0.9.1 — Phase 9b: matching runs by itself, AI in shadow
- **Gedara now matches on its own, twice a day** (12:30 and 21:30, and "Check now"): one function run
  per household looks at old pantry lines without a product, lines left in an "Other …" category, bank
  alerts that still need a category or whose bill total is only close, and things bought but not
  entered — Gedara's own rules first (learned names, memories, the inbox rules), an AI only for what
  they can't decide. **Nothing is booked:** every suggestion waits for a Yes / Change / Skip.
- **AI ladder, cheapest first, under US$1 a month** (Settings › Matching, owner switches it on): Groq
  `gpt-oss-120b` (free) asks first; OpenAI `gpt-6-luna` ($0.10 / $0.50 per 1M tokens) only when it is
  unsure; Gemini 3.8 Flash referees only a disagreement. The answer is what most votes agree on; how sure
  it is comes from that agreement. A monthly cost cap (US$0.90, costs counted at each model's highest
  announced price) and a daily request cap stop every call; each call's tokens and cost are recorded,
  never its content.
- **Safe by construction:** the AI never gets an SMS text, an account or card number, or a real id —
  only shop / item names, amounts and dates, with products and categories as short labels. Every text
  passes the OTP detector again and the finished request once more; if anything looks like a code the
  request is not sent at all (tested with the whole OTP corpus planted in every field).
- **Needs you** (Money): bill-line suggestions with how sure and why ("99 % sure · Gedara's rules",
  "two AIs agree"). Yes on an old line links the product without inventing stock (it was used up long
  ago) and teaches the bill name. Bank alerts show the AI's category or "probably the same purchase as
  …"; Bought-not-entered pre-fills name, maker, model and category.
- **Accuracy report** (Settings › Matching): the accuracy test asks the rules and the AI about lines and
  alerts you already decided, without telling them the answer, and shows how often each was right —
  overall, when "sure", per pattern — plus what you did with suggestions, this month's cost, recent runs.
- Attention shows "N matches to check"; Diagnostics shows `match-agent-1` and how many AI keys are set.
- Database: migrations 80–81 (`match_setting`, `match_suggestion`, `match_run`, `ai_usage`,
  `match_eval`, report views, `rpc_match_*`, `rpc_line_link_product`, `rpc_line_category`, cron
  `gedara-match`) and 82 (the key test is the owner's, once a minute, within the cap), schema 82;
  function `match-agent-2`; `scripts/ai-secrets.mjs` sets the keys from a
  hidden prompt. The matching engines moved to `supabase/functions/_shared/match` (the app imports them).

## 0.9.0 — Phase 9a: safer and smarter bank alerts (no AI yet)
- **OTPs can never be stored:** a new detector, the same in the app, the `sms-ingest` function and the
  database, drops one-time codes and passwords in English, Sinhala and Tamil wording, also written right
  after "OTP" (`OTP482913`), spaced out (`4 8 2 9 1 3`) or in Sinhala / Tamil / full-width digits; and,
  failing safe, any code-like number a bank alert doesn't explain. Tested with a shared corpus in both
  TypeScript and SQL; all 387 real prod alerts are still kept. Settings › Devices shows the stricter
  filter to paste into the phone app.
- **Every alert format seen so far is read:** BOC card payments (they used the card's bank prefix as its
  number), the new BOC ..708 account and its loan money, ETC top-ups (Transport › Parking & tolls) and
  low-balance notes, People's instalment plans, statements and reminders (notes: no money of their own),
  Seylan reversals (refunds, matched to the purchase they undo), Sampath charges in US cents. Alerts
  already in the inbox are read again with the new parser the first time the inbox opens.
- **Alerts follow your accounts:** "New account seen: BOC ··708 (17 alerts)" — one tap adds it and its
  alerts point to it at once; a large "Transfer Order Credit" is offered as a loan (a Loan account and a
  transfer), never as income; 708 → card pay-offs pair up as transfers like the savings account's.
- **Gedara remembers for the whole household:** a shop's category and usual card, and a bill line's
  category when you change it, are now shared by every device (they were kept per phone before; this
  device's old memories move over on their own).
- "Accept clear matches" also marks notes as seen.
- Database: migrations 77–79 (`sms_is_secret` v2, alert kinds `refund` / `info`, `rpc_sms_reparse` +
  account re-matching, `merchant_memory`, `line_memory`, `rpc_memory_learn`), schema 79; function
  `sms-ingest-2`. Export includes the new tables.

## 0.8.0 — Phase 8: Home Assistant in Gedara
- **House** page: every room from Home Assistant with its doors and windows (open in amber, closed in
  teal, "Open · 12:41"), lights, the AC (on/off, mode, − 24° +, room temperature) and switches such as the
  mosquito vaporizer and the emergency lights. One line on top says what matters ("Everything closed",
  or "Open: Bedroom Window 2"), and a House card on Home. Owner and members control; viewers look.
- **Settings › Devices › Home Assistant:** connect with an 8-digit code (`install.ps1 -HomeAssistant`),
  the bridge's health, and the chooser: Show / Control / a short name for everything, by room.
- **The bridge** (`devices/home-bridge`) runs on the Gedara Pi: Home Assistant's websocket API on the home
  network with a non-admin user's token that never leaves the Pi, outbound only. It can only switch
  lights and switches and set the AC's power, mode and temperature; nothing else in Home Assistant can be
  controlled from Gedara. Built for the log budget (a few MB a day).
- Database: migrations 75–76 (`home_token`, `home_entity`, `home_command`, `rpc_home_*`), schema 76;
  function `home-agent-1`. Diagnostics shows the bridge; Export includes its tables.

## 0.7.10 — songs up to 50 MB in Gedara, fewer logs
- **About 7× fewer logged requests from the music speaker** (Supabase's free-plan Log Ingestion was nearly
  full): the speaker's wait for a command now happens inside the database (migration 74, `rpc_media_wait`,
  function `media-agent-3`) instead of a check every 0.7 s. Taps still reach the speaker in about a second,
  and the Pi needs no update. The function logs a sync only when something happened, and the device pages
  refresh every 30 s instead of every 10–20 s. Database schema 74.
- "Add music" says the real limit, 50 MB (Supabase's free plan), and points bigger songs to the PC's
  Gedara Music folder, which has no limit.
- **Music on phones:** a long song title made the page wider than the screen (it ran off the right
  edge). Long titles are now cut with … and the page always fits; the e2e test checks it at 375 px.
- Speaker software 0.2.2:
  - **Sound on the 3.5 mm jack:** the shared-output setting from 0.7.9 (a dmix with fixed buffer sizes)
    never starts on the Pi 2's own jack, so the test sound (and music through it) hung and Gedara said
    "The speaker didn't answer". The jack mixes up to 8 sounds in its own chip, so it is now used directly;
    a USB sound card gets a dmix with its own settings. Setup plays a short beep to prove it.
  - The test sound gives up after 3 s, so Gedara gets an answer in time either way.
  - Setup finishes an install that was cut off earlier (`dpkg --configure -a`).
  - With no Bluetooth adapter plugged in, every status report waited about 10 s on Bluetooth, so Gedara said
    "The speaker didn't answer" even though the song played. The adapter check is now instant, and
    reports never wait on Bluetooth.
  - Setup waits for the Pi's own automatic updates instead of skipping AirPlay ("could not get lock").
  - The network module is installed before the agent restarts (no crash loop on the first run).

## 0.7.9 — Phase 7i: the speaker as a network speaker
- **AirPlay** (iPhone, iPad, Mac) and **Bluetooth** (Android, laptops, PCs) on the Gedara speaker:
  YouTube Music or any app plays straight to it, one source at a time.
- **In Gedara:**
  - Music and the mini player show "Playing from AirPlay · <phone>", and Play asks before taking the speaker back.
  - The speaker's page has a **Network speaker** card: AirPlay and Bluetooth switches, and **"Let a phone or PC pair (2 min)"** (the speaker is otherwise invisible to Bluetooth and refuses pairing), plus paired devices with Remove.
- Migration 73 (`media_player.source`, `media_bt_device`, `bt_pair` / `bt_forget`, settings `airplay` / `bluetooth`); schema_version 73. Edge Function `media-agent-2`.
- Pi: shairport-sync, BlueALSA (A2DP sink) and a shared dmix output, set up by `install.ps1 -Music`; agent 0.2.0 (`gedara_network.py`). Docs: `docs/media-player/network-speaker.md`.

## 0.7.8 — Phase 7h: Gedara Music
- **Music** (sidebar; Home card and mini player on the phone). The Raspberry Pi that shares the
  printer is also the household's speaker.
  - Now playing: the cover on a glow of its own colours, gold Play/Pause, volume (up to a household
    limit), shuffle/repeat, and a sleep timer that fades out.
  - Up next with drag to reorder; the library (songs, albums, artists, playlists, search); playlist pages.
  - A mini player on every screen.
- **Adding songs:**
  - "Add music" in Gedara (types checked by their first bytes, tags and covers read in the browser, 300 MB on their way at most);
  - Android Share → Gedara (after a tap on Add);
  - the PC's "Gedara Music" network folder.
- **Settings › Devices › Music speakers:** pairing with an 8-digit code (no key to copy). Each
  speaker's page has health, a test sound, the volume limit, the fade, "even out loud and quiet
  songs" and wind-down schedules (run by the Pi itself).
- Diagnostics: a speaker card and `media-agent` in the edge check. Export: the music tables.
- Migrations 70–72 (`media_device`, `media_library`, `media_player`); schema_version 72. Edge
  Function `media-agent-1`.
- Pi: `devices/media-player` (agent, `setup-media.sh`), installed by `install.ps1 -Music`; docs in `docs/media-player`.

## 0.7.7 — Phase 7f: merge products, brand-aware bill matching
- **Merge into…** on every product page: pick the product to keep ("Freelan Mustard Seeds" → "Mustard
  seeds") and everything moves to it in one step — stock and its history, bill prices, learned bill
  names (and the old name itself), barcodes, pack sizes, shopping-list items, jars, scale readings and
  QR labels. The duplicate is archived and its page says "Merged into …" (old labels still lead there).
  Same unit → lots and journal are re-pointed; another unit that converts (1 kg pack → g) → the stock is
  moved into new lots in the kept product's unit; units that don't convert are refused. Can't be undone.
- **Brand words**: once a bill name like "FREELAN MUSTARD SEEDS" was sent to "Mustard seeds", "freelan" is
  known as a brand and ignored when matching, so "FREELAN CHILLI POWDER" proposes "Chilli powder" with more
  confidence (still an amber "check" you approve). Learned from the bill names Gedara already remembers.
- **Jars win near-ties**: when two products match a bill line almost equally, the one a kitchen jar holds
  is proposed.
- Migration 69 `product_merge` (`product.merged_into_id`, `rpc_product_merge`; the journal may only be
  re-pointed by a merge; `rpc_undo` refuses a merge); schema_version 69.

## 0.7.6 — Phase 6b: the scale's log in Gedara
- **Scale log** on each scale's page (Settings › Devices): the scale's own messages, live, last 7 days
  ("[SCALE] steady: 1000.2 g", "[NET] Wi-Fi lost …", "[BOOT] … restart reason", "[CAL] …", "[OTA] …").
  Once the scale is built its USB port is sealed inside, so this replaces the Serial Monitor.
- Scale firmware 0.1.4 sends its log lines with each sync (kept on the scale while offline).
- Migration 68 `device_log` (+ `rpc_scale_log`); schema_version 68. Edge Function `scale-ingest-2`.
- Scale firmware 0.1.5: louder, clearer sound for a small speaker — the voice is shaped for it (bass cut,
  consonants lifted, compressed: about 9 dB louder on average) and stored as 8-bit mu-law instead of 4-bit
  ADPCM; chimes moved up to 1.5–2.6 kHz and up to 60 % of full scale (were 27 %).
- Scale firmware 0.1.6: every chime at full level (the result chimes were softer than "Ready"); the
  start-up sound waits for the internet clock, so quiet hours (22:00–06:00) apply to it too.

## 0.7.5 — Phase 6b Kitchen Scale Station
- **The kitchen scale** (ESP32-S3 + 5 kg load cell + NFC reader under the platform): put a container
  down and Gedara records what you used — "Sugar −24 g · 788 g left" — as a stock movement, never
  by editing stock. Each weighing is compared with the jar's stock, so small uses add up (2 g
  dead-band) and every weighing is also a free stock count.
- **Refills**: a heavier jar moves the difference in from the same product's other pantry stock
  (keeps its bill price). If there's nothing to move from, it asks: Move from pantry · Count
  correction · Later (also in Attention).
- **Pantry › Kitchen scale**: the iPad page — live state, the last result big with how long it took
  to arrive, open questions, recent weighings, keep-screen-on. **Pop-ups with Undo** on every other
  screen (switch per device).
- **Containers**: a place that holds one product, with its empty weight ("Weigh empty" on the scale
  or typed) and its NFC sticker — written from Android Chrome (Web NFC, a URL any phone opens) or
  linked on the iPad when the scale sees a new tag. Product pages list their containers; Android's
  Scan screen reads stickers.
- **Settings › Devices › Kitchen scales**: add a scale (its key is shown once, only a fingerprint is
  kept), sound + quiet hours, a calibration wizard, firmware upload + install on tap, health
  (last seen, firmware, Wi-Fi, queue, latency). Diagnostics shows the scale and the new
  `scale-ingest` function.
- Firmware + wiring + assembly + setup guide in `devices/kitchen-scale` and `docs/kitchen-scale`.
- Migrations 62–67 (`device`, `container_nfc`, `scale_reading`, `scale_rpcs`, `device_firmware`,
  `scale_attention`); schema_version 67. Edge Function `scale-ingest-1`; `attention-push-3`.

## 0.7.4 — Phase 7e Books are Things
- **Things carry barcodes** (a book's ISBN): scanning it opens the Thing; copies sharing an ISBN ask
  which one (each copy's own QR label opens it directly). Thing pages have a Barcodes section
  (camera / USB add, remove). Works offline too.
- **Move to Things**: Pantry shows "N products are in Things categories (Books …) → Move to Things".
  Each becomes a Thing with its own A-number, keeping its barcode, your QR labels and its photo.
  Products with stock left or bought on a bill stay in Pantry (the reason is shown). A product page
  in a Things category has the same button.
- **So it doesn't happen again**: an unknown barcode offers **New product** or **New thing**; the
  product form says when a Things category is picked and offers **Save as a thing instead**;
  Quick add › Add things keeps an ISBN / EAN as the thing's barcode (other codes stay the serial).
- **Fill this box back to back**: a book's ISBN or QR label goes straight in; a Pantry product with
  nothing in stock now just becomes usually kept in the box (Undo per row) instead of stopping.
- Migration 61 `thing_barcodes` (`asset_barcode`, `rpc_product_to_thing`); schema_version 61.

## 0.7.3 — Phase 7d Place types, your own categories, QR on Android
- **QR codes on Android**: the phone's own detector missed a printed A4 label that zxing reads at once
  (checked on Didula's screenshot of the Kitchen label). Now zxing also looks whenever the phone's
  detector misses, the camera takes a sharper picture (1080p) and uses continuous autofocus where the
  phone allows it.
- **Cupboard, Rack and File** are place types now (File for document folders), offered when a blank
  label is scanned ("New Cupboard") and in the place form.
- **Your own place types**: "+ New type" in the place form and in "New label — what is this?" — a name
  and an icon; it's picked at once. Settings › Place types renames, re-icons or archives them.
- **"+ New category…"** at the end of every category picker (bills, pantry products, things): add a
  sub-category under a main one and it's picked at once.
- Migration 60 `place_type`; schema_version 60.

## 0.7.2 — Phase 7c Scan polish + missed bank SMS
- **The camera starts by itself** on the Scan tab on phones and tablets once the camera was
  allowed for the site (laptops with the USB scanner keep the button). It starts again when you
  come back to the app.
- **Opened** on a product's scan card: marks one pack (the barcode's pack, or the label's usual
  amount, or that very lot) as opened. With "use within N days after opening" set on the product, its
  date moves to today + N (never later than the pack's own date). Undo for 8 s. Works offline.
- **Scan where it's kept, in one step**: a small scan icon next to a thing's "Kept in", a place's
  "Inside" and a product's new "Usually kept in" line. Scan the place label (camera or USB scanner)
  and it's saved at once, with Undo. A wrong label is explained inside the scanner, which stays open.
- **Add label** on every place, thing and product page: scan a blank label and it opens the item
  too, next to its own code. A label that already opens something else is refused with its name.
- **Missed bank SMS from a screenshot**: screenshot the bank's SMS thread and give it to the claude.ai
  Bill Scanner (new `bank_sms` section in `docs/bill-scanner-project.md`). The file appears under
  Money › Import › From Drive (or paste its JSON under Bank SMS, or share it from Android). Each alert
  gets its day from "Friday" / "Yesterday" / a date, is parsed like a forwarded alert, and alerts that
  already reached Gedara (same bank, amount and balance after) are left out. The rest go to the SMS
  inbox for the usual review. The inbox's "balance doesn't follow" warning links here.
- Fixed (from 0.7.1): the backup zip now includes the blank-label and move tables.
- Migration 59 `scan_bank_sms`; schema_version 59. `drive-scan` redeployed with the new document kind.

## 0.7.1 — Phase 7b Scan & photo everywhere
- **Camera button on every barcode field**: product page › Barcodes (a scan adds it at once),
  the new-product form, bill line → product (a known barcode picks its product, an unknown one
  starts a new product with it), and a thing's serial number. The USB scanner still types into the
  field; its Enter fills the field instead of submitting the form.
- **Photos from the camera or the gallery, in place**: a pencil on the big photo of a place,
  product and thing (Take a photo / Choose from gallery / Remove), saved at once. The three forms
  offer the same two choices. Laptops take the photo from the webcam in a sheet. Same WebP
  1600 px + 320 px thumb pipeline (rule 9).
- **Quick add** (Scan › Add products / Add things, "Add many" on Pantry and Things): scan, paste
  or type a code → the form opens prefilled (barcode + Open Food Facts, a serial number, or a
  blank label) → save → ready for the next scan. Undo for 8 s removes it again.
- **Put in a place** from any scan card: scan the thing / product / place, tap "Put in a place",
  scan the box. A product moves all its stock by default ("How much?" to move part); with no stock
  it offers "Make this its usual place". Undo for 8 s.
- **Fill this box** (scan card, place page, or right after a new box label): every thing,
  product or place scanned goes into the box, with a running list and Undo per row. Camera, USB
  scanner and typed codes all work.
- **Offline**: moves of things and places join the outbox (`rpc_move`, idempotent). If the item
  was moved again on another phone after your offline tap, the move is parked ("Move anyway" /
  "Discard"). Things and assigned labels are now in the offline catalogue, so they scan offline.
- **Blank labels** (Places › Blank labels): print sheets of new, never-used `HL:TAG` codes (A4
  6 × 9 URL QR with your saved grid and calibration, A4 mini 10 mm, NIIMBOT 20 / 10 mm PNGs),
  numbered "Sheet 7", 1–10 sheets at a time. Reprint a sheet with the same codes, or only its
  unused labels in their own cells. Codes never repeat and are never reused.
  - Scan a blank label (in Gedara or with the phone's camera) → "New label — what is this?": a
    new box / shelf / drawer / furniture / room, an existing place, a new or existing thing, or a
    product. From then on the label opens that item, next to its own code ("Extra labels").
  - Undo for 8 s, "Detach" any time (the same sticker is blank again), "Retire" a lost label for
    good. The sheet page shows every label's state.
  - On preview/staging every blank label prints "TEST" and needs an extra confirmation.
- Migrations 56 `label_blank`, 57 `label_blank_rpcs`, 58 `move_op`; schema_version 58.

## 0.7.0 — Phase 7 AI & polish
- **Works offline for scan-and-consume.**
  - The app starts with no signal: the service worker serves the app, and the products, barcodes,
    places, shopping list and membership are saved on the phone (IndexedDB, up to 7 days).
  - Scanning a product or place label or a known barcode works offline, and so do use, −1, open,
    move and waste, and shopping-list ticks. They wait in an **outbox** on the phone and sync in
    order when it's back online.
  - Every stock action now carries an id made when you tap (`rpc_stock_op`), so a retry or replay
    never takes stock twice.
  - If the other phone got there first (e.g. it used the last one), the action is **parked** in
    "Couldn't sync" on Pantry with "Use what's left" / "Discard". Nothing changes silently.
  - An older offline tick never overrides a newer change.
  - An offline banner shows the count, the Pantry tab shows a badge, and Diagnostics shows the queue.
  - Fixed a Phase 0 bug: the service worker's offline warm-up had never run (duplicate icon URLs
    made `Cache.addAll` reject everything). It now caches file by file with a retry, and matches
    cached files even when a server sends `Vary: Origin`.
  - Offline start is reliable: the saved catalogue is restored before routing begins, saved data
    survives failed refreshes, and it is always refreshed once the screen opens (so a reload never
    shows yesterday's stock as current).
  - An action queued behind another that is waiting for the network is never dropped: if it's
    refused later, it goes to "Couldn't sync".
- **Scanned files from Google Drive** (Money › Import › From Drive).
  - The claude.ai Bill Scanner project keeps saving JSON into your Drive folder. The `drive-scan`
    Edge Function reads that folder with a read-only Google service account, Zod-validates each
    file (Google Docs are read as text), and lists it here.
  - Bills open in the usual import review. Warranty cards and appliance rating plates fill in a
    new or existing thing, matched by serial number, then model.
  - Home shows "N scanned files to import", and so does the 07:00 summary.
  - New instructions for the claude.ai project are in `docs/bill-scanner-project.md`.
  - **Android: Share → Gedara** from the Claude app opens the shared JSON in Import.
- **Open Food Facts**: a new barcode's product form is prefilled with name, brand, pack size,
  a category guess and an optional photo. You're asked to check it.
- **Labels**:
  - HL:LOT labels for one pack or freezer bag ("EXP 26-10"). Scanning one uses that very pack.
  - **Mini 10 mm** labels (raw-code QR only) for small items, as NIIMBOT PNGs or an A4 mini sheet
    with its own saved grid.
- **Swipe on pantry cards** (off until you turn it on in Settings › Appearance):
  - right = use the usual amount
  - left = use all
  - hold = more actions
  All three have the 8 s Undo.
- **Places floor plan**: a picture per floor with rooms pinned on it. Drag the pins, or move them
  with the arrow keys. Tap a pin to open the room.
- **Export & backup** (Settings › Export): one zip with every table as JSON and CSV, plus photos
  and documents. Home reminds you when the last backup is over a month old.
- **Sinhala (සිංහල)**: every screen is translated. The language is chosen per person in Settings ›
  Appearance and synced across devices, and the Noto Sans Sinhala font is loaded only when Sinhala
  text is on screen. Dates follow the language; amounts stay Rs (en-LK).
- **Checks**:
  - `scripts/pwa-check.mjs` stands in for Lighthouse's removed PWA audit: 24/24 on a local build,
    including offline start.
  - Lighthouse: performance 83 on a local build, the same as v0.6.0 built the same way;
    accessibility 100 (the login page now has a main landmark); best practices 100.
- Migrations 50–55: `stock_op`, `shopping_tick`, `lot_code`, `floor_plan`, `scan_inbox`,
  `export_attention`. Edge Functions: `drive-scan-1` (new) and `attention-push-2` (new Attention kinds).

## 0.6.0 — Phase 6 Insights & Attention
- **Every number is a link** down to the record. Insights (`/insights`) has seven areas, and the
  drill path is kept in the URL (`/insights/spend?from=2026-09&cat=…&sub=…&name=…`), so any view
  can be bookmarked or opened on another device:
  - **Cash flow**: in vs out, savings rate, budget vs actual, recurring vs other spending, balances
    over time.
  - **Spending**: category → sub-category → product or bill-line name → the bill lines. You can
    also group by shop, account, "paid with", or a day × hour heatmap.
  - **Prices**: Rs per unit over time, comparison between shops, and a **personal inflation index**
    from your own basket (chain-linked, weighted by spend, with no CCPI).
  - **Pantry**: bought vs used vs wasted, waste by category with spoil rate, when things run out,
    and stock value by place.
  - **Things**: cost vs worth now, insured vs not, cost per month, and warranty and service
    calendars.
  - **Utilities**: units and the real Rs per kWh / m³ from recurring bills, and how long an LP gas
    cylinder lasts.
  - **Places**: what each place holds and is worth, and what hasn't moved in 12 months.

  A bill line opened from Insights is highlighted on its bill (`?line=`). The stock journal filters
  by product, reason and dates.
- **Attention** (`/attention`, the Home card and the bell's badge) comes from the database and
  covers:
  - food that has expired, is past best-before or is due within 5 days
  - products below minimum or running out within 5 days
  - recurring bills and insurance renewals that are due or overdue
  - warranties ending within 30 days, and services due
  - things still to enter, and bank alerts still to review
  - budgets at 90 % or over

  Items can be hidden until tomorrow, for a week, or until they change. Undo is available.
- **Daily notification at 07:00** (Web Push) on the devices you turn it on for, in Settings ›
  Notifications. It works on Android Chrome, laptop Edge / Chrome, and iPhone / iPad from the
  Home-Screen app. There is a test button. The `attention-push` Edge Function, run by `pg_cron`,
  sends one short summary and only when there is something to say. Diagnostics shows the job and
  its last run.
- **Recurring bills** (Money › Recurring): quick presets for CEB, water, phone, gas and insurance.
  They repeat every n days, weeks, months or years, with reminders a chosen number of days before.
  - **Pay** saves the expense and links it in one step, and can record the kWh / m³ used.
  - **Already in Money** links an SMS or scanned bill.
  - **Skip this time** is also available.
  - Due dates are computed, so deleting a payment makes the bill due again.
- **Budgets** (Money › Budgets): one amount a month per main category, carried over until you
  change it, with a "usual" suggestion. Home's Budget burn card and the Spent ring now use them.
- **Recent activity** on Home: bills added or deleted, stock actions (one entry per action),
  services, new products and places, and the life of things. Each entry opens its record.
- **⌘K / Ctrl+K palette** searches products (including Sinhala names and barcodes), things
  (A-number, model, serial), places, bills, bill lines and categories, and runs commands.
  Shortcuts: `/`, `N`, `S`, `G` then `H/M/P/T/L/I/A`, and `?`.
- Database: migrations 40–49:
  - `pg_trgm`, `pg_cron`, `pg_net`
  - `recurring_rule`, `recurring_skip`, `meter_reading` and their RPCs
  - `budget`
  - activity triggers
  - the attention feed
  - `push_subscription` and `push_run`
  - Insights views
  - `search_all`
  - daily cron jobs

## 0.5.0 — Phase 5 Things
- **Things** (replaces Homebox): a photo gallery of what you own with its A-number (A-0042), where
  it is, and warranty / service / status chips. Search by name, A-number, serial, model or tag;
  filters (at home, needs attention, lent, in repair, stored, sold / gone) and tag chips; totals for
  "paid" and "worth now". Adding a thing asks 5 things (photo + name, category, place, price and
  date, warranty); the rest is under "More details": make, model, serial, quantity, condition,
  status, shop, useful life + salvage value (suggested per category), insured, **part of** another
  thing, **tags**, notes and the category's own **fields** (Settings › Fields for things; starter
  fields for Electronics, Home appliances, Furniture, Books, Tools).
- **Bought, not entered yet**: bill lines that go to Things (appliances, electronics, furniture …)
  wait on the Things page, Home and the bill page. "Add to Things" prefills name, price, date and
  shop from the bill and links the thing to its line; "Not a thing" keeps the line as an expense
  only (with Undo). Clothing, footwear and gifts no longer go to Things by default. A line with a
  thing keeps its lines when the bill is edited; deleting the bill keeps the thing.
- **Thing page**: value now (straight-line depreciation), cost of owning it (price + services −
  sale) in total and per month, details and custom fields, parts, **receipts and documents** (photos
  or PDFs up to 10 MB; the receipt of the bill it was bought on shows too), and its **history**
  (bought → moved → lent → returned → sold). Actions: move (with its parts, or by scanning the
  place's label), lend / got it back, **service plan** (every 6 months …, next due), **log a service
  or repair** — the cost becomes an expense in Money (Services › Repairs & maintenance, or the
  plan's category) or is linked to an expense already there (SMS / scanned bill), so nothing is
  counted twice — **sell** (the income goes to Money under Income › Sale of belongings; Undo takes
  both back) or "gave it away", split "6 chairs" into 6, delete with Undo.
- **Labels and scanning**: asset labels on the NIIMBOT 20 mm (raw HL:AST code + A-number) and the
  A4 sheet (URL QR + name + A-number · place); scanning a thing's label opens it (camera, USB
  scanner, or the phone's own camera through /s/HL:AST:…).
- Places show the things kept there; Home shows what your things are worth and, under Attention,
  services due within 7 days, warranties ending within 30 days and things still to enter. Bills get
  a **Receipt and documents** section. Settings › **Storage** shows how much the photos and
  documents take (Google Drive overflow deferred until it nears 70 % of the free 1 GB).
- Supabase migrations 33–39: `asset` (HL:AST code, never-reused A-number, bill-line link with price
  / date / shop defaults (GDLIN), sold guard (GDSLD)), `tag` + `asset_tag` + `category_field` +
  `attachment.title`, `maintenance_plan` + `maintenance_log` (next due follows the logs), `activity`
  (asset timeline, written by triggers), `rpc_log_maintenance` / `rpc_delete_maintenance_log` /
  `rpc_asset_sell` / `rpc_asset_unsell` / `rpc_asset_split` + guards on bill lines with things
  (GDRTD) + deleting a sale's income brings the thing back, category data (clothing / footwear /
  gifts expense only, "Sale of belongings"), views `v_asset`, `v_asset_pending_line`,
  `v_maintenance_due`, `v_storage_usage`. schema_version = 39.
- pgTAP: 46 isolation assertions (every new table and view, viewer read-only, codes / A-numbers /
  sale columns / logs / timeline never client-written) and 56 behaviour assertions (bill → thing,
  GDLIN, GDRTD, parts can't loop, service → expense create / link / delete and next due, sell /
  unsell / delete the income, split, lend / return / move timeline, A-numbers never reused, value
  and cost of ownership). Vitest: depreciation, months like Postgres `age()`, warranty states, field
  templates and value checks, PDF / image sniffing. Playwright: the done-when replay (TV from a bill,
  fridge, laptop, receipts, warranty dates, AC service → expense) plus lend, sell + Undo, label and
  deep link, on phone + iPad.

## 0.4.0 — Phase 4 The spine
- **One bill, one confirm** (Money › Import › Scanned bill): each line now shows where it goes:
  **Pantry** (a lot of a product, priced from the line: "1 pack = 10 pcs · Rs 57.00 / pcs"),
  **Things** (kept for Phase 5) or **Expense only**. Import logs the expense, creates the lots
  (bought on the bill date, product's place and due date unless changed) and ticks the shopping
  list, all at once, with an 8 s Undo (= delete the bill again).
- **Product matching**: barcode printed on the bill → a bill name learned before → name similarity
  (pre-selected in amber "check" when close; only suggested when ambiguous or in another category).
  Lines without a match offer "New product" (prefilled) or "Not stock" right in the row; lines left
  without a product don't block the import (they're saved as plain bill lines, "Send to pantry"
  later); a unit the product can't convert asks "how much is 1 pcs?" and saves the pack size.
  Importing one bill opens its page.
- **Learning**: every confirmed line teaches its printed name ("WHITE SUGAR 1KG" → Sugar), also
  "not stock" (bottled water). The product page lists its **names on bills** (removable) and
  **prices by shop** (Rs per kg / L / pc, cheapest highlighted).
- **Bill page**: each line shows where it went ("In the pantry: Sugar" links to the product;
  "Goes to Things (Phase 5)"); **Send to pantry** routes lines of a bill that's already in Gedara
  (SMS / manual / imported before its products existed). Editing a bill whose lines feed the pantry
  changes the header only. Deleting a bill takes its unused stock back; if some was used, you can
  delete it and keep the stock.
- **Shopping list** (Pantry › List): products and free text, quantities, "have 200 g",
  "cheapest recently Keells Rs 480 / kg", bought items with the bill they were bought on. Products
  below their minimum are added by themselves ("low"; "Not now" hides one). Live between phones.
  Home's Attention card and the Pantry header show how much is on it; product pages have "To list".
- Supabase migrations 28–32: `product_alias` (+ `private.bill_name_norm`), `transaction_line.product_id`
  + `v_line_route`, `shopping_list_item` (+ Realtime, `rpc_shopping_sync`), bill routing
  (`rpc_import_bills` routes lines, `rpc_route_lines`, header-only edits of routed bills (GDRTD),
  `rpc_delete_transaction(p_id, p_keep_stock)` taking stock back (GDUSE)), `v_product_price`,
  `v_shopping_list`; `v_product_stock`'s last price skips taken-back purchases. schema_version = 32.
- pgTAP: 48 routing assertions (lots, conversions, unit cost, dates, learning, ticks, duplicates,
  cross-household ids, routing an existing bill, locked lines, delete / keep stock, prices by shop,
  Σ delta invariant), 36 alias + shopping-list isolation / sync assertions. Vitest: bill-name
  normalisation (same as SQL), matching tiers, routes, previews, summary, list order. Playwright:
  the done-when bill (8 lots, 3 ticks, one confirm) and delete, and a shopping-list round trip, on
  phone + iPad.

## 0.3.0 — Phase 3 Pantry core
- **Pantry** (replaces Grocy, fresh start, no import): stock overview with search, filter chips
  (needs a look / expired / past best-before / due soon / running low / opened / out / archived),
  stat tiles (in stock, stock value with "N without a price", needs a look), product cards with a
  one-tap −1 and a ⋯ menu (Add / Use / Open / Move / Count / Waste), each with an 8 s Undo.
- **Products**: ≤ 5 fields (name, category, counted-in unit, usual place, dates) + "More details"
  (Sinhala/Tamil name, bought-as unit with "1 pack = 400 g", minimum, quick-use amount, days once
  opened / in the freezer, photo). A new product copies the settings of the last one in its category.
  Every product gets an HL:PRD label code (A4 + NIIMBOT labels from the product page).
- **Product page**: stock, value, price per kg / L / pc, lots in FEFO order (place, due, opened,
  cost) with Use / Open / Move / "Still fine +30 days" / Change date, barcodes and pack sizes, history.
- **Stock journal** (Pantry › Journal): every movement, grouped per action, Undo once.
- **Scan**: product labels and barcodes open the product with Use / Add; an unknown barcode offers
  "New product" (prefilled) or "Add to a product"; old Grocy labels say so. Place pages list the
  stock kept there. Home shows the real pantry value.
- **Units** (Settings › Units): household units (tin, sachet, dozen = 12 pcs); sizes never change.
- Supabase migrations 22–27: household units, `product`, `product_barcode` + `product_unit_conversion`,
  `stock_lot` + append-only `stock_movement`, stock RPCs (purchase / consume / open / transfer /
  inventory / set due / undo; FEFO, row locks), `v_stock` / `v_product_stock` / `v_stock_journal`.
  schema_version = 27.
- pgTAP: 56 stock-RPC assertions (conversions, FEFO across 2 lots, opened first, splits, freezer,
  inventory, undo + refusal, Σ delta invariant), 34 product/unit/barcode isolation, 26 stock isolation.
  Vitest: unit conversion, display, status chips. Playwright: product → 2 lots → FEFO use → Undo →
  journal → scan, on phone + iPad.

## 0.2.1 — Phase 2b Bank SMS import
- **Bank alerts inbox** (Money › Alerts): every bank / card SMS lands here first; nothing reaches the
  ledger until someone confirms it. Suggestions per alert: link to the scanned bill or Sheet row it
  belongs to (a bill waiting in "Card — to be matched" moves to the card the alert names), BOC debit +
  card payment → one transfer with its Rs 25 CEFT fee (either order, up to 36 h apart), ATM → Cash,
  money in → income, anything else → a new expense (category remembered per merchant). One gold
  "Accept N clear matches"; Reviewed tab with Undo; live updates via Realtime.
- **Balance checks**: each alert's "Balance available" / "Avl bal" is chained to the previous one
  (a jump flags a missed alert or a pending hold); USD card charges get their rupee cost from the
  drop in available credit; account pages show "Bank said … / Gedara …".
- **Phone forwarding** (Settings › SMS forwarding, owner only): add an Android phone, copy the ready
  settings for the open-source "SMS to URL Forwarder" app (URL, secret header, JSON template, sender
  allow-list, OTP-blocking text filter); last seen / counts / rejected sender; remove = token dead.
- **SMS backup import** (Money › Import › Bank SMS): an "SMS Backup & Restore" .xml is filtered in the
  browser (bank senders only, no OTPs / promos / personal messages) and sent through the same parser.
- Parsers for BOC savings + BOC card, Sampath, People's and Seylan (all real formats seen so far);
  unknown formats from these senders are kept as "New kind of alert".
- Edge Function `sms-ingest` (sms-ingest-1): device token (sha256 only in the DB) or signed-in user,
  Zod, size caps, OTP / promo drop, counts-only replies and logs. Diagnostics shows its version.
- Supabase migrations 18–21: `sms_device`, `sms_message`, SMS RPCs (+ `rpc_save_transaction` now
  wraps `private.save_transaction`), `v_sms_balance_check`. schema_version = 21.
- pgTAP: 41 SMS assertions (isolation, owner-only devices, hidden token hash, service-role-only
  device ingest, OTPs never stored, dedupe, link/post/ignore/unlink). Vitest: parsers on every real
  sample, matcher, backup reader. Playwright: import → link → transfer + fee → balances → phone
  forwarding, on phone + iPad.

## 0.2.0 — Phase 2 Money core
- **Money**: month view with In / Spent / Net, account strip, ledger-style list grouped by day with
  search + account / category filters; transaction page with lines, Rs per kg / L, fingerprint, edit
  and delete (8 s Undo).
- **Add**: expense / income / transfer in one sheet (≤ 5 fields, ledger v7 quick tiles, split into
  lines, optional bank fee on transfers); a repeat of the same entry asks "save another?".
- **Accounts**: Cash, BOC Savings, four credit cards (limits, owed, available, % used) and
  "Card — to be matched"; starting balance (cards from the SMS "Avl bal"), reconcile via a
  correction entry, bulk-move matched card bills; balances are always computed.
- **Import**: Bill Scanner JSON (files or paste; HTML/Google-Doc and bad shapes rejected, ledger v7
  fingerprints so repeats show "Already imported", discount/rounding line so totals match) and the
  old ledger Sheet CSV with a per-month reconciliation (to the rupee).
- **Categories** settings (ledger v7 set + Income), Home Net / Spent tiles and 6-month cash flow
  from real data.
- Supabase migrations 11–17: `unit`, `category` (+ seed), `merchant`, `account` (+ seed),
  `money_transaction` + `transaction_line`, write RPCs, balance / cash-flow views. schema_version = 17.
- pgTAP: money master data + transactions (isolation, viewer read-only, RPC rules, balances).
  Vitest: fingerprints against all 240 Sheet line ids and the 5 scanner samples, Sheet parser
  reconciliation, bill schema, dates. Playwright: the Phase 2 flow on phone + iPad.

## 0.1.0 — Phase 1 Places & Scanning
- **Places explorer**: rooms → furniture → boxes as photo tiles with counts; drill-in pages with
  breadcrumb, kind/climate chips, the place's QR code, add inside / edit / move / delete (8 s Undo);
  honest "arrives in Phase 3 / 5" panels for pantry and things. Places card on Home, row in Settings.
- **Photos**: magic-byte check, resized in the browser to WebP 1600 px + 320 px thumbnail (WASM
  encoder fallback where the browser can't encode WebP, e.g. Safari), private bucket + signed URLs.
- **Labels**: A4 sheet PDF for the Epson (6 × 9 landscape, URL QR + name + breadcrumb, partial-sheet
  start cell, calibration page, per-printer offsets saved for the household); NIIMBOT 20 × 20 mm
  1-bit 203 dpi PNGs (raw code, QR version 1-M) to print from the NIIMBOT app.
- **Scan**: camera HUD (native BarcodeDetector, self-hosted zxing-wasm fallback, torch, rapid-fire
  with repeat debounce), typed code, USB keyboard-wedge scanner on every screen (result toast).
- **Deep links** `/s/<code>` open the place; signed-out visitors return there after login.
- Supabase migrations 7–10: HL code generator, `location` (immutable unique codes, same-household
  parents, no cycles, trigger-kept paths), `attachment`, `label_profile`. schema_version = 10.
- pgTAP: location / attachment / label_profile isolation tests. Vitest: codes, QR, sheet geometry,
  PDF, 1-bit PNG, wedge, tree, image sniffing, redirect. Playwright: the full Phase 1 flow.

## 0.0.2 — Aurora redesign + colour themes
- New design language "Aurora": drifting aurora light, glass rail/cards, floating phone dock with a gold Scan orb,
  page transitions, count-up numbers (all respect Motion / reduced-motion).
- Settings › Appearance: 5 aurora themes (Aurora, Nebula, Lagoon, Ember, Mono) + Motion; synced per user.
- Home "Pulse": KPI tiles, cash-flow, budget, attention and activity panels with honest empty states.
- Redesigned sign-in; ⌘K / search and notifications show what's coming; version badge no longer wraps.

## 0.0.1 — Phase 0 Foundation (in progress)
- pnpm workspace; `apps/web` = Vite 8 + React 19 + TS 6 (strict) + Tailwind 4 + shadcn-style UI,
  TanStack Router (file-based) + Query, supabase-js, Zod, i18next (`en`).
- Ledger v7 design tokens + self-hosted Space Grotesk / IBM Plex Mono.
- Network-first service worker (injectManifest), version-stamped caches, update toast.
- Email-OTP login (invite-only), not-invited screen, 5-tab shell (bottom bar / left rail).
- Diagnostics: version + git SHA + DB schema_version + SW version; Test connection
  (Auth, DB, Storage, Realtime, Edge fn, SW); clear cache & reload.
- Supabase migrations 1–6: app_meta/schema_version, household tenancy + RLS helpers,
  invite-on-signup trigger, `household-files` bucket + storage RLS, Gedara household seed,
  RLS helpers moved to the non-exposed `private` schema. schema_version = 6.
- pgTAP tests (tenancy, invites, storage, app_meta), Vitest units, Playwright e2e.
- Edge Function `ping` (ping-1).
