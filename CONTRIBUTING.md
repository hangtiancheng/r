# Development and deployment

[Home](README.md) · [Backup format](docs/data.md) · [GitHub Actions workflow](.github/workflows/deploy.yml)

## Setup

Use Node.js 24 or later. CI uses Node.js 24. Install the pnpm version specified in package.json with `npm install --global pnpm@12.10.1` if needed. Run `pnpm install --frozen-lockfile` for a reproducible installation. Commit package.json and pnpm-lock.yaml together when changing dependencies.

## Commands

The Makefile forwards tasks to package scripts. Lint and format checks leave source files unchanged. Review the diff after running a fix or formatting command.

| pnpm                             | Make                         | Purpose                                          |
| -------------------------------- | ---------------------------- | ------------------------------------------------ |
| `pnpm install --frozen-lockfile` | `make install`               | Install locked dependencies                      |
| `pnpm dev`, `pnpm start`         | `make dev`, `make start`     | Start Vite                                       |
| `pnpm build`                     | `make build`                 | Check types and build dist                       |
| `pnpm preview`, `pnpm serve`     | `make preview`, `make serve` | Preview the existing production build            |
| `pnpm typecheck`                 | `make typecheck`             | Check application, configuration, and test types |
| `pnpm lint`, `pnpm lint:fix`     | `make lint`, `make lint-fix` | Check or fix ESLint findings                     |
| `pnpm format:check`              | `make format-check`          | Check formatting                                 |
| `pnpm format`, `pnpm fmt`        | `make format`, `make fmt`    | Format files and sort Tailwind classes           |
| `pnpm fix`                       | `make fix`                   | Run ESLint fixes and Prettier                    |
| `pnpm test`                      | `make test`                  | Run unit tests with in-memory IndexedDB          |
| `pnpm check`                     | `make check`                 | Check types, lint, formatting, and unit tests    |
| `pnpm run ci`                    | `make ci`                    | Run checks and build for production              |
| `pnpm test:e2e`                  | `make e2e`                   | Run Chromium tests against dist                  |

## Verification

Run the following commands in order. On Linux, add `--with-deps` to the browser installation command if system libraries are missing.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium --only-shell
pnpm run ci
pnpm test:e2e
```

[Browser tests](tests/workspace.spec.ts) start a preview server on 127.0.0.1 port 4387 and use isolated browser contexts. Keep that port available and build with the default production path. Tests cover portrait and landscape layouts, English controls and Chinese data, section editing, conflicting saves, imports, reset, and multipage PDF links. Check touch dragging and printing on target devices when changing those interactions.

[Unit tests](tests/resume.test.ts) cover backups, validation, list operations, Markdown, and storage transactions. Keep types, schema, fixtures, factories, validation, forms, paper rendering, tests, and documentation aligned when changing the data model.

## Language and layout

Use English for project documentation, code comments, UI text, accessible names, errors, and test descriptions. Preserve Chinese content in the bundled resume, paper template, domain values, and author watermark. Use CJK examples in tests that exercise those cases. Keep editor labels separate from persisted values. Check longer English labels at narrow widths.

Prefer Tailwind utilities for responsive layout. Shared theme variables, print rules, and styles for PDF capture live in `src/index.css`.

## Project map

- `src/components/resume-workspace.tsx` connects the viewer and editor. Hooks in `src/hooks` manage document state, export, and appearance.
- `src/components/modules` shares section sorting between the desktop panel and mobile drawer. Dialogs hold edits until the user applies them. Shared form controls and UI primitives live in `controls` and `ui`.
- `src/components/paper` renders the resume and Markdown. `src/lib` contains validation, IndexedDB transactions, ordering, formatting, watermarks, and export. html2canvas captures one page at a time and jsPDF embeds images and links.
- `public` holds icons and the theme icon script. `src/data` contains the default resume, signature image, and schema.

## Static deployment

Production builds use `/r/` by default. For a domain root, run `VITE_BASE_PATH=/ pnpm build`. For a subdirectory, use a path such as `VITE_BASE_PATH=/resume/ pnpm build`. Pass the same environment variable to `pnpm preview`. Serve the contents of dist over HTTP at the chosen path.

For GitHub Pages, choose GitHub Actions as the publishing source in repository settings. Pull requests run verification. Pushes to main and manual runs on main publish after checks, the build, and browser tests pass. Only the deployment job receives Pages write and OIDC permissions.

Before reusing this project, review the bundled resume, `src/data/hangtiancheng.png`, the author mark in `src/lib/watermark.ts`, icons, page metadata, package links, deployment path, and tests that reference the default content. Keep private backups out of public and version control.
