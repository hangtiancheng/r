# Resume data and recovery

[Home](../README.md) · [JSON Schema](../src/data/resume.schema.json) · [Full example](../src/data/default-resume.json) · [TypeScript types](../src/lib/types.ts)

## Backup format

Start with **More → Download resume JSON**. Save the file as one complete UTF-8 JSON object. Keep all top-level fields except the optional `$schema` editor hint and `moduleNames` overrides. The importer rejects missing fields, unknown properties, incorrect types, duplicate IDs, and inconsistent section references.

| Field                      | Meaning                                                                                                                        |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `id`, `updatedAt`          | The document ID is 1. The revision is a nonnegative safe integer in milliseconds. The app generates a new revision on import.  |
| `title`                    | Resume title and suggested filename. An empty title defaults to `resume` for downloads.                                        |
| `base`                     | Personal details, birth display, graduate status, first employment date, contact information, and highest degree.              |
| `edu`, `works`, `projects` | Education, work, and project entries. Each job has its own `details` array.                                                    |
| `honors`, `customModules`  | Awards and custom sections. Each custom section has an ID, name, and Markdown body.                                            |
| `moduleNames`              | Optional display names for `base`, `edu`, `work`, `project`, and `honor`. Unspecified keys use the English labels in Sections. |
| `hiddenModules`            | Hidden built-in section IDs without the `kind:` prefix. Entries and custom sections use their own optional `hidden` boolean.   |
| `moduleOrder`              | Every built-in and custom section key exactly once, including hidden sections.                                                 |

Names must be nonblank, single-line strings. The editor trims surrounding whitespace and omits overrides that match the default. Renaming a section preserves its order, visibility, and entries. Custom sections keep their names in `customModules[].name`.

For example, a resume with one custom section whose ID is `skills` can place it after education using this order.

```json
[
  "kind:base",
  "kind:edu",
  "custom:skills",
  "kind:work",
  "kind:project",
  "kind:honor"
]
```

## Validation and display

- Use `[]` for empty lists and an empty string for optional text. IDs must be unique within each list, nonempty, and free of whitespace. Work detail IDs are scoped to one job.
- Use local calendar dates in `YYYY-MM-DD` format with years 1000 through 9999. Existing `YYYY-MM` values retain month precision. Birth date is required. Birth and employment start dates cannot be in the future. Age uses the local calendar day when provided.
- Name, mobile number, and email are required. Enter an 11-digit Chinese mobile number beginning with 1, without the +86 prefix. Email addresses need a local part, an @ sign, and a domain containing a dot.
- Supply a school, company, project name, award name, or section name for the corresponding entry. Education, work, and project entries need a start date. When `ongoing` is true, the `end` field can be empty. Otherwise the end date cannot precede the start date. When either date omits the day, compare only the year and month. Award dates are optional.
- The editor uses English controls. The bundled resume has Chinese section names and date labels. Gender and degree choices retain their Chinese values in JSON. Keep those values when editing a backup by hand.
- Markdown links support HTTP, HTTPS, mailto, and tel. The project link field also accepts plain text and detects HTTP and HTTPS links.

## Storage

The app reads key 1 from the `resumes` table in the `yukino-resume` IndexedDB database. It initializes that record only when missing. Save, import, and reset compare the revision and write the new record in one transaction. The `resume-theme` and `resume-watermark` localStorage preferences stay out of JSON backups.

## Recovery

- **Import failed** — Keep the original backup. Check the reported field path, JSON syntax, schema, and rules above. Complete any unfinished draft fields before importing. The importer does not merge or migrate older formats.
- **Another tab updated the resume** — Download the draft, exit the editor, and download the latest saved copy. Compare both files and merge the changes you want before importing.
- **Storage unavailable** — Check the browser profile, protocol, host, port, storage permissions, and available space. If the record is malformed, preserve a copy from the IndexedDB panel in browser developer tools before clearing site data.
- **Old content after deployment** — The browser keeps your local record. Back it up, then choose **More → Reset to default** to load the bundled resume.
