# Changelog

The TypeScript, Python and Go SDKs share one version number. The section for a version is
what its release page on GitHub says.

## 1.6.0

Page operations: work on PDFs you already have, not only render new ones.

- **`pdfcraft.pdf`:** `merge`, `split`, `pages`, `rotate`, `deletePages`, `extractPages`,
  `compress`, `stampImage`, `fillForm`, `formFields`, `pageNumbers`, `watermark`, `fromImages`,
  `toImages`, `toMarkdown`, `toText` and `metadata`.
- **`pdfcraft.pipeline.run`:** up to ten steps in one call, from merge, images to PDF, compress,
  page numbers, watermark, rotate, metadata and split.
- **Files:** bytes, base64 or an https URL.
- **Errors:** password-protected PDFs are refused with `unsupported_file`, because the API does
  not accept document passwords.
- **Billing:** one unit per page processed. A failed call is not charged.

Nothing in 1.5.0 was removed or renamed.
