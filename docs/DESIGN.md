# Design rules — newmall

> The «monochrome editorial» look (docs/RESEARCH.md §6.4, docs/decisions.md 2026-12-21) only works
> when every control is ours. One native widget breaks it, so these rules apply to the public pages
> **and** the admin panel.

## 1. No native `<select>` — ever

The OS popup is blue, square and stuck to the trigger. Use the shared listbox components instead:

- catalog filters and the map category filter → `components/FilterSelect.tsx` (catalog mode
  pushes `/dokonlar?...`; controlled `onChange` mode for the map search)
- admin forms → `components/admin/SelectField.tsx` (submits its value through a hidden input)

Listbox anatomy: trigger `h-11 rounded-xl border border-ink/15`; panel `mt-2 rounded-xl
border-border bg-surface p-1.5 shadow-lift` (8 px gap under the trigger); option rows
`rounded-lg px-3 py-2.5 text-sm hover:bg-surface-muted`; the chosen option `bg-surface-muted` + ✓;
Escape and a click outside close it. Long lists scroll inside the panel (`max-h-72 overflow-y-auto`).

## 2. No `window.confirm` / `window.alert`

Browser dialogs appear at the top of the window and look nothing like the site. Destructive actions
open a centred modal (`components/admin/DeleteForm.tsx`): overlay `bg-ink/40`, `rounded-2xl` surface
card `max-w-sm p-6 shadow-lift`, title + muted text, ghost «cancel» button and an ink confirm button;
Escape and the overlay close it.

## 3. Focus and colour

Keyboard focus ring is ink (`:where(a, button, [tabindex]):focus-visible { outline: 2px solid ink }`);
text fields show focus with their border colour (`focus:border-ink`). Blue is never used for hover,
focus or selection. Hover text = `text-muted`; hover surfaces = `bg-surface-muted`, or invert
(`hover:bg-ink hover:text-white`) on pills.

## 3b. Links vs buttons — action links look like buttons

Content links stay text: nav menu, card titles, category chips, contact links (phone, Telegram).
**Action links** — «go back», «manage», «view», «edit», «reset», «all stores / all promos» — must
look like buttons, not body text with an arrow. Use the pills from `components/pill.ts`:
`pillPrimary` (ink, the main action), `pillGhost` (bordered, secondary), `pillGhostSm` (inside
cards), `pillLight` (on dark panels); admin row actions use `adminBtnGhostSm`. A bare
`font-mono … →` link is a review finding, not a style choice.

## 4. Shape and type rhythm

Sections and cards: `rounded-2xl` (hero `rounded-3xl`), `border border-border`, `bg-surface`,
`shadow-card`; inputs `h-11 rounded-xl`; secondary buttons ghost bordered, primary buttons ink.
Labels: mono 10 px uppercase `tracking-[0.16em] text-muted`. Headings: Inter Tight (`font-display`).

## 5. Motion

Only `Reveal` / `.reveal` `revealRise` on public pages (docs/decisions.md 2026-12-21). Admin pages
are static; hover lift is allowed on cards.

## 6. Data rules worth knowing

- A store appears on the floor map only when it has a zone (`stores.zone_id`); one zone = one store
  and one zone belongs to one floor. The store form links floor + zone (`StoreLocationFields`):
  choosing a zone selects its floor, the zone list shows only free/own zones of that floor, and the
  Server Action rejects a mismatch (`?xato=zone_floor`). To free a zone, clear «Zona yo'q» on the
  occupying store or delete that store (deactivating it keeps the zone occupied in the DB).
- Telegram accepts `@name`, `name` or a full `t.me` URL; display it through `telegramLink()`
  (lib/format.ts) — never a hardcoded handle.
- User/role management is superadmin-only (`/admin/foydalanuvchilar`); a superadmin cannot change
  their own role (lockout guard) and every change writes an `audit_log` row.
- A store belongs to one tenant: the users page disables stores that another tenant already owns
  («band: <tenant>») and the Server Action rejects a conflict (`?xato=store_taken`); a
  `UNIQUE(store_id)` migration backs the rule in the database.
- Password inputs use `components/PasswordField.tsx` (monochrome eye toggle, `aria-pressed`);
  forms that validate themselves (JS or Server Action) carry `noValidate` so the styled message
  box shows instead of the browser's native bubble.

**Before shipping new UI:** search the diff for `<select` and `window.confirm` — both must be absent.
