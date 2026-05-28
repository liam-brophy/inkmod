# InkMod

Browser-only EPUB typography tool for e-ink reading. No backend — everything runs in the browser using JSZip.

## Stack

- **Vite + React** (JSX, no TypeScript)
- **JSZip** — EPUB archive reading and writing
- **Google Fonts** — font loading for preview and injected exports
- No router, no state management library, no build server

## Module structure

```
src/
  fonts.js          — curated font set + DEFAULT_SETTINGS
  epub/
    ingest.js       — File → structured book object (JSZip + DOMParser)
    spine.js        — chapter content access by index
    inject.js       — CSS generation + style injection into spine items
    export.js       — ZIP repack + browser download trigger
  ui/
    Preview.jsx     — sandboxed iframe at X4 dimensions, scaled 65%
    Controls.jsx    — live typography sliders and font select
    FontLoader.jsx  — injects Google Fonts <link> tags into document head
    ChapterNav.jsx  — prev/next chapter with spine item label
    ExportPanel.jsx — download button + V2 XTC/XTCH stubs
  App.jsx           — root state (book, settings, currentChapter)
  App.css           — all app styles (dark sidebar, paper preview area)
  index.css         — reset + body defaults
```

## Data flow

1. User drops `.epub` → `ingestEpub()` unpacks and parses OPF → book object
2. `getChapterContent(book, index)` → chapter HTML string
3. `generateInkModCSS(settings)` builds style block → injected into iframe blob URL for live preview
4. On export: `injectStyles(book, settings)` writes style into every spine item → `exportEpub()` repacks and downloads

## Book object shape

```js
{
  metadata: { title, author },
  spine: [{ id, href, mediaType, properties }],  // href is absolute ZIP path
  manifest: { [id]: { href, mediaType, properties } },
  files: { [zipPath]: Uint8Array },
  opfPath, opfDir, fileName,
}
```

## V1 known limitations

- EPUB images won't render in preview — relative paths break in blob URL context
- Exported EPUBs load fonts via Google Fonts CDN; device needs internet on first render
- Chapter labels come from spine item IDs, not the nav document (NCX/nav.xhtml)

## V2 scope (not started)

XTC/XTCH export — Xteink native bitmap format. Requires crengine compiled to WASM or Tauri + cr2xt backend. Stub UI already present in ExportPanel.jsx.

## Preview viewport

Xteink X4 — 758×1024px, scaled to 65% in the UI. Constant defined in `src/ui/Preview.jsx`.

## Commands

```
npm run dev    # dev server
npm run build  # production build
npm run preview # preview production build
```
