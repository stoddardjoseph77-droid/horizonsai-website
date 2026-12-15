# Newsletter content

Deals and insight pieces for the site. The site reads these files at build time, so a new file goes live on the next deploy (push to main).

## Add a deal (`content/deals/<slug>.json`)

1. Copy `sample-midwest-48-unit-multifamily.json` to a new file. The file name is the URL: `content/deals/midwest-48-unit-multifamily-2027-01.json` becomes `/deals/midwest-48-unit-multifamily-2027-01`.
2. Set `"slug"` to the same name as the file (the build fails if they differ).
3. Delete the `"sample": true` line.
4. Fill in the fields. `address`, `yearBuilt`, `estValue`, `keyFacts`, `photo` and `photoAlt` are optional. Put photos in `public/deals/` and set `"photo": "/deals/<file>.jpg"`.
5. `status` is `available`, `under-review` or `gone`. A `gone` deal shows a banner and the signup form instead of the booking button.

**Never put owner data in a deal file.** No owner name, entity, phone or email. The owner box on the page is a placeholder only. The build stops if a field name looks like owner data (`ownerName`, `ownerPhone`, `email`, ...).

Deal pages are `noindex` (deals go stale). `/deals/all` lists every deal that is not a sample, newest first.

## Add an insight (`content/insights/<slug>.md`)

Copy `sample-insight-format.md`. The front-matter block at the top holds `title`, `date` (YYYY-MM-DD), `summary` (one line, also the meta description) and optionally `draft: true`. Draft posts render at their URL for preview but are not listed, not in the sitemap, and noindex. The body is markdown.

Files that start with `_` are ignored.
