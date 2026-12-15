# Insight pieces

The site reads these files at build time, so a new file goes live on the next deploy.

Copy `insights/sample-insight-format.md`. The file name is the URL. The front-matter block at the top holds `title`, `date` (YYYY-MM-DD), `summary` (one line, also the meta description) and optionally `draft: true`. Draft posts render at their URL for preview but are not listed, not in the sitemap, and noindex. The body is markdown.

Files that start with `_` are ignored.

## Deals

Deals live in the newsletter email, not on the site. Link each deal's button to `https://www.horizonsai.co/book-a-call?deal=<deal-name>&source=newsletter`, using letters, numbers and hyphens in the name. The deal name is saved on the Cal.com booking.
