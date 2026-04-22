# Changelog

## v0.2.0 — 2026-04-22
- Consolidate 7 capture tabs into 4: `Repo | Tool | Snippet | MD Converter`
- Snippet tab gets a sub-type dropdown: Code snippet, Nugget, Idea, Todo, Append to todo (last choice persists)
- New MD Converter tab: drag-drop or pick a file → convert via Trollspace public API → download the `.md` (and optionally save as a nugget). Trivial formats (CSV/JSON/HTML/etc.) convert inline; PDF/Office/images/audio go through LlamaParse and poll for completion
- Requires Trollspace public API at v0.X with `/markdown/convert` endpoints (deployed 2026-04-22)

## v0.1.1
- Initial implementation
