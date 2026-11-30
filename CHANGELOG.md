# Changelog

## v0.5.0 — 2026-11-29
- Repo & Tool import tabs: live duplicate check against Trollspace (`/repos/check` and `/tools/check`) with a warning banner and "Import anyway" override.
- Primary brand buttons now use dark text (`#0f1115`) on amber (`#ffab00`) for WCAG AAA contrast, and MD Converter download button reads `"Download file"`.

## v0.4.0 — 2026-11-29
- MD Converter tab: added 1-click **Convert current page** to capture the active tab's HTML and send it through `/markdown/convert` for structured Markdown output (download or save as a Trollspace nugget).
- MD Converter tab: moved and shortened the supported formats hint inside the dashed drag-and-drop zone.

## v0.3.0 — 2026-05-22
- Repository made public; license switched from MIT to Apache-2.0 for consistency with the rest of the Trollefsen Labs extension family (DOM Daddy, troll-mcp).
- `manifest.json` gains `homepage_url` pointing at the GitHub repo so Chrome surfaces it on the extension management page.
- README rewritten in DOM-Daddy style — centered ANSI Shadow "TROLLY" title block, bold "C A P T U R E A N Y T H I N G" tagline, companion-product link to DOM Daddy.
- Internal: agent operating manual (`CLAUDE.md`) is no longer tracked.

## v0.2.3 — 2026-04-23
- Fix "null value in column description" error when saving a snippet, nugget, todo, or tool with no description — empty string is now sent instead of omitting the field.

## v0.2.2 — 2026-04-22
- MD Converter button no longer shows `(N/120)` while polling — that was the runaway-timeout cap, not a file count, and it looked alarming. Now reads `Converting… 5s`, `Converting… 10s`, etc.

## v0.2.1 — 2026-04-22
- Default API base URL is now `https://api.trollefsen.com/v1` (the Cloudflare Worker that fronts the Trollspace public API). The raw Supabase URL is no longer surfaced in the options page.
- Existing installs auto-migrate on next API call — the old Supabase base URL is replaced with the new one.
- `host_permissions` adds `api.trollefsen.com`; the previous Supabase host stays whitelisted as a fallback for users who customized it.

## v0.2.0 — 2026-04-22
- Consolidate 7 capture tabs into 4: `Repo | Tool | Snippet | MD Converter`
- Snippet tab gets a sub-type dropdown: Code snippet, Nugget, Idea, Todo, Append to todo (last choice persists)
- New MD Converter tab: drag-drop or pick a file → convert via Trollspace public API → download the `.md` (and optionally save as a nugget). Trivial formats (CSV/JSON/HTML/etc.) convert inline; PDF/Office/images/audio go through LlamaParse and poll for completion
- Requires Trollspace public API at v0.X with `/markdown/convert` endpoints (deployed 2026-04-22)

## v0.1.1
- Initial implementation
