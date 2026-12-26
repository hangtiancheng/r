# Resume editor

[Live resume](https://hangtiancheng.github.io/r/) · [Data and recovery](docs/data.md) · [Development and deployment](CONTRIBUTING.md) · [MIT license](LICENSE)

Edit a Chinese resume in an English interface, reorder sections, back up your work as JSON, and export an A4 PDF with clickable links. The app runs in a browser on mobile and desktop. It uses React, TypeScript, Tailwind CSS, Vite, and IndexedDB.

**Check the bundled data before publishing.** The [default resume](src/data/default-resume.json), including hidden entries, the signature image, and the hidden watermark text are public in the build. Editing and saving in the browser changes your local copy. To update the public resume, edit the default file, rebuild, and deploy.

## Run locally

Use Node.js 24 or later and pnpm 12.10.1. From the repository root, run

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the URL printed by Vite, usually `http://localhost:5173/`. For a production preview, run `pnpm build` followed by `pnpm preview` and open `http://localhost:4173/r/`. Make users can start with `make install` and `make dev`.

## Edit and save

1. Select **Edit**. Tap a visible section on the page or open **Sections** to access every section, including hidden ones. On wide screens the section list appears on the right.
2. Edit **Section name** to rename a section in the list, on the page, and in exported PDFs. **Use default** restores the built-in English label. The bundled resume supplies Chinese headings. Personal details only shows a separate heading when you give it a custom name.
3. Select **Apply** to update the draft. **Cancel** or Escape discards the changes in that dialog. Custom sections need a name and appear on the page once they have content.
4. Drag a handle to reorder sections. With a keyboard, focus the handle, press Space, move with the arrow keys, and press Space again. Use switches to hide sections or individual entries. Hidden content remains in backups and still goes through validation.
5. Select **Save** to write the draft to IndexedDB. Leaving the editor discards unsaved changes. Use **Download draft JSON** to keep a copy before leaving.
6. Open **More** to copy, download, import, or reset the resume. Import and reset replace the whole saved document. Download a backup first.

Work details, projects, and custom sections support Markdown lists, emphasis, code, tables, and links. The preview ignores raw HTML and displays image descriptions without fetching external images.

## Export and appearance

- **Export** generates a light A4 PDF from visible sections. Long resumes span multiple pages. The PDF embeds page images with clickable links. For selectable text, try browser printing and check the page breaks.
- **Watermark** switches between a visible signature and a hidden author mark. Both modes identify the author. To inspect a screenshot locally, choose **More → Reveal hidden watermark**. An original, uncompressed PNG works best. Scaling and compression may obscure the mark.
- **Appearance** offers System, Light, and Dark. The browser stores appearance and watermark preferences separately from the resume.

## Keep a backup

The app stores one resume per browser profile and origin. A different port, domain, browser, or device can show a different copy. Pages on the same origin can share data. Clearing site data or closing a private session can erase your work. There is no cloud sync or version history. Keep a JSON backup and see [recovery instructions](docs/data.md#recovery) for storage errors and conflicting edits.
