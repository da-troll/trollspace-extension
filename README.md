<div align="center">

<pre>
████████╗██████╗░░██████╗░██╗░░░░░██╗░░██╗░░░██╗
╚══██╔══╝██╔══██╗██╔═══██╗██║░░░░░██║░░╚██╗░██╔╝
░░░██║░░░██████╔╝██║░░░██║██║░░░░░██║░░░╚████╔╝░
░░░██║░░░██╔══██╗██║░░░██║██║░░░░░██║░░░░╚██╔╝░░
░░░██║░░░██║░░██║╚██████╔╝███████╗███████╗██║░░░
░░░╚═╝░░░╚═╝░░╚═╝░╚═════╝░╚══════╝╚══════╝╚═╝░░░
</pre>

**C A P T U R E &nbsp; A N Y T H I N G , &nbsp; S A V E &nbsp; E V E R Y T H I N G**

</div>

A Manifest V3 Chrome extension for capturing the current page into [Trollspace](https://app.trollefsen.com) without leaving your browser. Import repos and tools, save snippets, nuggets, ideas, and todos, append checklist items to existing todos, or convert files to markdown — all with a single shortcut. Companion to [DOM Daddy](https://github.com/da-troll/DOM-Daddy): DOM Daddy extracts data *out* of pages; Trolly captures data *into* your knowledge base.

## Project structure

```
manifest.json                               # MV3 manifest — popup, service worker, commands
public/
└── icons/                                  # Extension icons (16/32/48/128px)
src/
├── background/
│   └── service-worker.ts                   # Bridges active tab context (URL, title, selection) to popup
├── lib/
│   ├── api.ts                              # Fetch wrapper with bearer auth + typed endpoint methods
│   ├── storage.ts                          # chrome.storage helpers — API key, base URL, todos cache
│   ├── types.ts                            # API and message-passing types
│   └── context.ts                          # Parses tab URL into { isGithubRepo, githubRepoUrl, … }
├── options/
│   ├── index.html / main.tsx               # Entry point for the options page
│   └── Options.tsx                         # API key input with live validation probe
└── popup/
    ├── index.html / main.tsx               # Entry point for the popup
    ├── Popup.tsx                           # 4-tab shell + shortcut wiring
    ├── components/
    │   └── ui.tsx                          # Button, Input, Textarea, Select, Field, Banner
    ├── hooks/
    │   ├── useActiveTab.ts                 # Fetches tab context from service worker on mount
    │   ├── useApiKey.ts                    # Reads API key from chrome.storage, reacts to changes
    │   └── useShortcut.ts                  # Registers in-popup Ctrl/Cmd+Shift+L handler
    └── forms/
        ├── RepoImportForm.tsx              # POST /repos/import
        ├── ToolImportForm.tsx              # POST /tools/import
        ├── SnippetForm.tsx                 # Sub-type dropdown router
        ├── CodeSnippetForm.tsx             # POST /snippets
        ├── NuggetForm.tsx                  # POST /nuggets
        ├── IdeaForm.tsx                    # POST /ideas
        ├── TodoForm.tsx                    # POST /todos
        ├── TodoAppendForm.tsx              # GET /todos → append → PUT /todos/:id
        └── MdConverterForm.tsx             # POST /markdown/convert → poll /markdown/convert/:jobId
```

## Features

Four tabs: `Repo | Tool | Snippet | MD Converter`.

| Action | What it does |
|---|---|
| **Repo** | Auto-detected on `github.com/*/*` — one click to pull repo metadata into Trollspace |
| **Tool** | Pre-fills URL + page title; server scrapes meta description automatically |
| **Snippet** | Sub-type dropdown — Code snippet, Nugget, Idea, Todo, or Append to todo. Last choice persists |
| **MD Converter** | Drag-drop or pick a file → server-side conversion to markdown. Trivial formats (CSV, JSON, HTML, RTF, XML, TSV, TXT) convert inline; PDF, Office docs, images, and audio go through LlamaParse |

Selected text on the page auto-fills the relevant content field (snippet code, nugget content, idea content).

**Keyboard shortcut — `Ctrl/Cmd+Shift+L`:**
- Popup closed → opens popup, focuses the action bar
- Action bar focused → triggers auto-detected import (Repo if on GitHub, Tool otherwise)

## Quick start

### 1. Get an API key

1. Open [app.trollefsen.com](https://app.trollefsen.com)
2. Go to **Settings → API Keys**
3. Click **Create API key**, give it a name, copy the key (`troll_usr_…`)

### 2. Install the extension

**Option A — download a pre-built zip:**

1. Download the latest `trollspace-extension-vX.Y.Z.zip` from [Releases](../../releases)
2. Unzip it — you'll get a `trollspace-extension/` folder
3. Open `chrome://extensions` in Chrome
4. Toggle **Developer mode** (top-right)
5. Click **Load unpacked** and select the unzipped `trollspace-extension/` folder

**Option B — build from source:**

```bash
git clone git@github.com:da-troll/trollspace-extension.git
cd trollspace-extension
npm install
npm run build
# Then load unpacked → dist/
```

### 3. Configure your API key

On first install, the options page opens automatically.

1. Paste your `troll_usr_…` key into the **API key** field
2. Click **Save & validate** — the extension probes the API to confirm the key works
3. Done. Click the extension icon (or press `Ctrl/Cmd+Shift+L`) to start capturing

## Usage

### Import a GitHub repo

Navigate to any GitHub repository page. Open the popup — the **Repo** tab is pre-selected and the URL is pre-filled. Click **Import repo**.

### Import a tool / website

On any non-GitHub page, open the popup. The **Tool** tab has the current URL and page title pre-filled. The Trollspace API will scrape the meta description automatically if you leave the description blank.

### Save selected text as a snippet, nugget, or idea

Highlight text on the page, then open the popup. The selection is auto-filled into the relevant content field depending on which tab you're on.

### Append to an existing todo

1. Open the popup → **Snippet** tab → select **Append to todo** from the dropdown
2. Search your todos by name (fetches latest 50, cached for 60s)
3. Click a todo to select it
4. Type the new checklist item and hit **Append item**

The item is appended as `- [ ] <text>` at the end of the todo's markdown content.

### Convert a file to markdown

1. Open the popup → **MD Converter** tab
2. Drag a file onto the drop zone (or click to pick)
3. Hit **Convert to markdown** — trivial formats return immediately; complex ones poll until LlamaParse is done
4. Optionally tick **Also save to Trollspace as nugget** (name defaults to filename), then **Download** / **Save & download**

LlamaParse formats require a LlamaParse API key configured in Trollspace → Settings → Integrations.

### The dual-action shortcut

`Ctrl/Cmd+Shift+L` is registered as a Chrome command that opens the popup. Once the popup is open:

- The action bar at the top is auto-focused
- Pressing `Ctrl/Cmd+Shift+L` again while the action bar is focused kicks off the smart import for the current tab (Repo tab if on GitHub, Tool tab otherwise)
- Pressing it when another field is focused moves focus back to the action bar

## Development

**Requirements:** Node.js 18+, Chrome

```bash
npm install
npm run dev      # Vite dev server with crxjs HMR
```

Load the extension in Chrome for development:

1. `chrome://extensions` → Developer mode → Load unpacked
2. Point at the project root (crxjs writes to a temp dev dir during `npm run dev`)

Or build first and load `dist/`:

```bash
npm run build
# Load unpacked → dist/
```

**Type checking:**

```bash
npm run lint     # tsc --noEmit
```

## API

All requests go to the Trollspace public API at `https://api.trollefsen.com/v1` — a Cloudflare Worker that fronts the underlying Supabase edge function. The raw Supabase host is kept whitelisted as a legacy fallback for users who customized the base URL before v0.2.1. Authentication is via `Authorization: Bearer <key>` on every request.

| Action | Endpoint |
|---|---|
| Import GitHub repo | `POST /repos/import` |
| Import tool from URL | `POST /tools/import` |
| Create snippet | `POST /snippets` |
| Create nugget | `POST /nuggets` |
| Create idea | `POST /ideas` |
| Create todo | `POST /todos` |
| List todos | `GET /todos?limit=50` |
| Append to todo | `GET /todos/:id` → mutate content → `PUT /todos/:id` |
| Convert file to markdown | `POST /markdown/convert` (multipart) |
| Poll markdown job | `GET /markdown/convert/:jobId` |
| Validate API key | `GET /snippets?limit=1` |

The append operation is a client-side read-modify-write — there is no server-side append endpoint. The `updateTodo` call overwrites the full `content` field, so the extension fetches the current content first and appends the new `- [ ] item` line.

## Permissions

| Permission | Reason |
|---|---|
| `storage` | Stores API key, base URL, and short-lived todos cache |
| `activeTab` | Reads the current tab's URL and title on popup open |
| `scripting` | Reads the selected text from the current tab |
| `host_permissions: api.trollefsen.com` | Default API endpoint — the Cloudflare Worker fronting Trollspace |
| `host_permissions: onyrysthhdjfhwxuezap.supabase.co` | Legacy fallback for installs that customized the base URL before v0.2.1 |
| `host_permissions: trollefsen.com` | Surfaces under the Trollefsen domain the API may need to reach |

## License

Apache License 2.0 — see [`LICENSE`](LICENSE).
