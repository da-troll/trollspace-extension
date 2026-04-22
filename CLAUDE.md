# CLAUDE.md — Trollspace Extension

## What this is

A Chrome extension (Manifest V3) that captures the current browser tab into
Trollspace. It talks directly to the Trollspace Supabase edge function via a
user-supplied API key stored in `chrome.storage.local`.

No server component. No OAuth. No build server. Ship = build locally → zip →
load unpacked.

## Tech stack

| Layer | Choice |
|---|---|
| Bundler | Vite 5 + `@crxjs/vite-plugin` |
| UI | React 18 + Tailwind 3 (no shadcn — just Tailwind utilities) |
| Data fetching | TanStack Query v5 |
| Language | TypeScript strict |
| Target | Chrome MV3 only |

## Key paths

| Path | Purpose |
|---|---|
| `manifest.json` | MV3 manifest — source of truth for permissions, commands, entry points |
| `src/lib/api.ts` | All API calls. Bearer auth, envelope parsing, typed endpoint methods |
| `src/lib/storage.ts` | `chrome.storage.local/session` helpers. API key + todos cache |
| `src/lib/types.ts` | Shared types (API shapes, message passing) |
| `src/background/service-worker.ts` | Active-tab context bridge (URL, title, selection → popup) |
| `src/popup/Popup.tsx` | Top-level popup shell — tab routing + shortcut wiring |
| `src/popup/forms/` | One form per action. All forms are self-contained |
| `src/popup/components/ui.tsx` | Shared UI primitives (Button, Input, Textarea, etc.) |
| `src/options/Options.tsx` | API key + base URL config with live probe validation |

## API

The Trollspace API is a Supabase edge function fronted by a Cloudflare Worker.
The default base URL is:

```
https://api.trollefsen.com/v1
```

The Worker rewrites `/v1/*` → `/functions/v1/public-api/api/v1/*` on
`onyrysthhdjfhwxuezap.supabase.co`. The raw Supabase URL still works and is
kept in `host_permissions` as a fallback for users who customized the base URL
manually before v0.2.1.

**Do not change this to `trollefsen.com/api/v1`** — that path is not proxied
and returns the static landing page (HTTP 200, `text/html`), which causes a
confusing "Request failed: HTTP 200" error. The right host is the `api.`
subdomain, not the apex.

Auth: `Authorization: Bearer troll_usr_…` on every request.

Key endpoints:

| Action | Call |
|---|---|
| Import repo | `POST /repos/import` `{ url, name?, is_public? }` |
| Import tool | `POST /tools/import` `{ url, name?, description?, category? }` |
| Create snippet | `POST /snippets` `{ name, code, language?, description?, tags? }` |
| Create nugget | `POST /nuggets` `{ name, content, description? }` |
| Create idea | `POST /ideas` `{ name, content }` |
| Create todo | `POST /todos` `{ name, content?, description? }` where `content` is markdown with `- [ ]` lines |
| Append todo item | `GET /todos/:id` → append `\n- [ ] text` to `content` → `PUT /todos/:id` |
| Convert file to markdown | `POST /markdown/convert` `multipart/form-data { file }` → `{ source: "inline", markdown }` or `{ source: "llamaparse", jobId, status: "pending" }` |
| Poll markdown job | `GET /markdown/convert/:jobId` → `{ status: "pending" \| "success" \| "error", markdown?, error? }` |

`updateTodo` **overwrites** `content` entirely — always read-modify-write. Never call it
blind.

The envelope is always `{ success: boolean, data: T, meta: { timestamp } }`.
Errors return `{ success: false, error: string }`. If the response is not
`application/json`, something is wrong with the base URL.

## Build

```bash
npm install
npm run build    # tsc -b && vite build → dist/
npm run lint     # tsc --noEmit
```

`dist/` is gitignored. Never commit it.

## Local development

```bash
npm run dev
# Chrome → chrome://extensions → Developer mode → Load unpacked → dist/
# crxjs supports HMR — popup changes hot-reload without reloading the extension
```

## Releasing a new version

1. Bump version in **both** `manifest.json` and `package.json` (they must match)
2. Run `npm run build`
3. Package the dist:
   ```bash
   cp -r dist /tmp/trollspace-extension
   cd /tmp
   python3 -c "import shutil; shutil.make_archive('/home/eve/workspaces/shared/images/extensions/trollspace-extension-vX.Y.Z', 'zip', '.', 'trollspace-extension')"
   rm -rf /tmp/trollspace-extension
   ```
4. Commit the version bump: `git commit -am "chore: bump to vX.Y.Z"`
5. Tag: `git tag -a vX.Y.Z -m "vX.Y.Z — <summary>"`
6. Push: `git push origin main && git push origin vX.Y.Z`
7. Create GitHub release:
   ```bash
   gh release create vX.Y.Z \
     --repo da-troll/trollspace-extension \
     --title "vX.Y.Z — <title>" \
     --notes "<release notes>" \
     /home/eve/workspaces/shared/images/extensions/trollspace-extension-vX.Y.Z.zip
   ```
8. The zip is also served at `https://clawdash.trollefsen.com/media/extensions/trollspace-extension-vX.Y.Z.zip`

**Versioning convention:** `major.minor.patch`
- patch — bug fixes, copy changes, dependency bumps
- minor — new capture type or meaningful UX addition
- major — breaking change (e.g. auth model overhaul, MV3 → MV4)

## Chrome extension mechanics worth knowing

- **`_execute_action` command** — Chrome's built-in command type that opens the popup.
  Declared in manifest `commands`. No service-worker handler needed.
- **`activeTab` permission** — grants tab URL/title access and `scripting.executeScript`
  on the current tab when the user invokes the extension. No blanket host access needed
  for reading tab context.
- **`scripting` permission** — required to call `chrome.scripting.executeScript` even
  with `activeTab`. Needed for reading selected text.
- **Service worker lifecycle** — MV3 service workers terminate when idle. The popup
  messages the SW on mount (`GET_ACTIVE_TAB_CONTEXT`) and waits for a response with
  `return true` in the listener to keep the channel open for async reply. If the SW is
  asleep, Chrome wakes it automatically for message events.
- **`chrome.storage.session`** — cleared when the browser session ends. Used for the
  todos cache (60s TTL). Appropriate for short-lived data that doesn't need to survive
  restarts.
- **Popup sizing** — Chrome clips popups at `800×600`. The popup is constrained to
  `w-[380px] max-h-[600px]`. Don't let forms overflow vertically without a scroll
  container.

## Tab structure (v0.2.0+)

The popup has **four** tabs: `Repo | Tool | Snippet | MD Converter`.

- **Snippet** is a router: an internal dropdown picks the sub-type (Code snippet,
  Nugget, Idea, Todo, Append to todo). Each sub-type renders its own form.
  Last choice persists in `chrome.storage.local` under `trollspace.lastSnippetType`.
- **MD Converter** uploads a file via `multipart/form-data` to the public-api
  `/markdown/convert` endpoint. Trivial formats return the markdown inline;
  LlamaParse formats return a `jobId` that the form polls every 1500ms (max 120
  attempts ≈ 3 minutes). Result is downloaded as a `.md` file and optionally
  saved as a nugget.

The `request` helper in `src/lib/api.ts` skips the `Content-Type: application/json`
header when `init.body instanceof FormData`, so the browser sets the multipart
boundary correctly.

## Adding a new capture type

1. Add types to `src/lib/types.ts` (input shape, response shape if needed)
2. Add an endpoint method to `src/lib/api.ts`
3. Create `src/popup/forms/YourForm.tsx` — follow existing forms as template
4. Add a tab entry to `TABS` array in `src/popup/Popup.tsx`
5. Render the form inside the `{active === 'yourtab' && ...}` block in `Popup.tsx`
6. If the new type has list/search needs (like todos), add cache helpers to `storage.ts`

## Common mistakes

- Calling `updateTodo` without reading first → silently overwrites content
- Putting anything sensitive in `chrome.storage.sync` — it syncs across all signed-in
  Chrome profiles. API keys go in `storage.local` only.
- Forgetting to add a new external hostname to `host_permissions` in `manifest.json` —
  extension fetch calls to unlisted hosts are blocked silently (no CORS error, just
  network failure)
- Committing `dist/` or `*.tsbuildinfo` — both are gitignored, keep it that way
