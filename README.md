# PDF Flow

PDF Flow is a browser-based PDF toolkit designed to make common document tasks
simple, fast, and private.

> **Project status:** Early development. The repository currently contains the
> application structure and initial components, but the full build configuration
> and implementation are still being completed.

## Planned features

- Edit PDF pages with text, images, shapes, highlights, drawings, and redactions
- Add signatures, watermarks, and page numbers
- Merge and split PDF documents
- Rotate and reorder pages
- Compress PDF files
- Preview changes before downloading
- Undo and redo editing actions
- Light and dark themes

## Technology

The project is structured as a React application and is intended to use:

- Vite
- Tailwind CSS
- PDF.js for PDF rendering
- Client-side PDF processing and export

## Project structure

```text
src/
|-- components/   Reusable UI and PDF editor components
|-- hooks/        Editor, upload, export, and interaction hooks
|-- lib/pdf/      PDF processing utilities
|-- pages/        Application pages and PDF tools
`-- utils/        Shared utility functions
```

## Getting started

Local setup instructions will be added when the initial application scaffold and
package configuration are complete.

## Privacy

PDF Flow is designed around client-side document processing so files can remain
in the user's browser whenever supported by the selected PDF operations.

## License

No license has been selected yet.
