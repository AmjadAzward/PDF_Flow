# PDF Flow

PDF Flow is a planned browser-based workspace for viewing, editing, organizing,
and exporting PDF documents. The project aims to bring frequently used PDF tools
into one approachable interface while keeping document processing in the browser
wherever an operation can be performed safely on the client.

> [!IMPORTANT]
> PDF Flow is in the early scaffolding stage. The repository contains the planned
> application structure and an initial authentication layout, but most source and
> configuration files are placeholders. It is not yet ready to install or run.

## Table of contents

- [Vision](#vision)
- [Planned capabilities](#planned-capabilities)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Current implementation status](#current-implementation-status)
- [Getting started](#getting-started)
- [Development roadmap](#development-roadmap)
- [Privacy and security](#privacy-and-security)
- [Contributing](#contributing)
- [License](#license)

## Vision

PDF Flow is intended to remove the friction of switching between separate tools
for routine PDF work. A user should be able to upload a document, make visual or
structural changes, preview the result, and download the finished file through a
single workflow.

The planned product principles are:

- **Simple:** Common actions should be easy to discover and require few steps.
- **Private:** Prefer client-side processing so documents do not need to leave the
  browser.
- **Responsive:** Support practical workflows across desktop and smaller screens.
- **Reversible:** Provide undo and redo for editing operations where possible.
- **Accessible:** Use semantic controls, keyboard interactions, and clear status
  feedback.

## Planned capabilities

### PDF editing

- Add, move, resize, and remove text overlays
- Insert images and signatures
- Draw freehand annotations
- Add shapes and highlights
- Apply redaction overlays
- Select elements and edit their visual properties
- Zoom, navigate, and preview pages
- Undo and redo document changes

### Page organization

- Reorder pages
- Rotate individual pages
- Delete unwanted pages
- Merge multiple PDF documents
- Split a document by page ranges
- Add page numbers with configurable placement

### Document output

- Add configurable watermarks
- Compress PDF files
- Preview the final document
- Export and download the processed PDF
- Package multiple split results as a ZIP archive

### Account experience

The repository includes planned pages for registration, login, password recovery,
password reset, and OAuth consent. Authentication behavior is not implemented in
the current scaffold.

## Architecture

PDF Flow is structured as a React single-page application. The intended technical
direction is:

| Area | Planned responsibility |
| --- | --- |
| React | Page composition, editor state, and reusable interface components |
| Vite | Local development server and production bundling |
| Tailwind CSS | Responsive styling and theme tokens |
| PDF.js | PDF loading, parsing, and page rendering |
| Client-side PDF library | Document modification and export |
| Browser storage/state | Temporary editing sessions and local workflow state |

The editor is organized around small hooks and components. Rendering, element
interaction, page operations, and export logic have separate planned modules so
they can evolve independently.

## Project structure

```text
PDF_Flow/
|-- base44/
|   |-- config.jsonc              Application service configuration
|   `-- entities/                 Planned data entity definitions
|-- src/
|   |-- api/                      API client integration
|   |-- components/
|   |   |-- common/               Shared headers, buttons, dialogs, and branding
|   |   |-- editor/               PDF canvas, toolbar, overlays, and properties
|   |   |-- home/                 Landing-page upload and quick-tool sections
|   |   |-- merge/                Merge workflow components
|   |   |-- split/                Split workflow components
|   |   `-- ui/                   Reusable UI primitives
|   |-- hooks/                    Editor state and document workflow hooks
|   |-- lib/
|   |   `-- pdf/                  PDF loading, editing, rendering, and export logic
|   |-- pages/                    Route-level application screens
|   |-- utils/                    Shared utility functions
|   |-- App.jsx                   Application shell and routing entry point
|   `-- main.jsx                  Browser application entry point
|-- index.html                    HTML entry document
|-- package.json                 Package metadata and scripts
|-- tailwind.config.js           Tailwind configuration
`-- vite.config.js               Vite configuration
```

## Current implementation status

As of the current repository version:

- The directory and module layout has been created.
- `AuthLayout` provides an initial React layout for account-related pages.
- `createPageUrl` provides a small page-name-to-URL helper.
- Most components, hooks, pages, PDF utilities, and configuration files are empty
  placeholders.
- Dependencies and npm scripts have not been defined in `package.json`.
- No automated tests or continuous-integration workflow are configured.

This status section is intentionally explicit so contributors do not mistake the
scaffold for a working release.

## Getting started

The project cannot currently be installed because its package manifest and build
configuration have not been completed. Once the initial application setup lands,
the expected development workflow will be:

```bash
git clone https://github.com/AmjadAzward/PDF_Flow.git
cd PDF_Flow
npm install
npm run dev
```

The expected production checks will be documented alongside the scripts added to
`package.json`, typically including:

```bash
npm run lint
npm run build
```

Do not rely on these commands until the package configuration is implemented.

## Development roadmap

### Phase 1: Application foundation

- Define package dependencies and npm scripts
- Configure Vite, React, Tailwind CSS, and linting
- Add routing and the shared application layout
- Establish theme tokens and reusable UI primitives

### Phase 2: Document workspace

- Validate and load local PDF files
- Render pages and thumbnails
- Add page navigation, selection, and zoom controls
- Establish editor state with undo and redo

### Phase 3: Editing and page tools

- Implement text, image, drawing, shape, highlight, and redaction tools
- Add signatures, watermarks, and page numbers
- Implement merge, split, rotate, reorder, and delete operations

### Phase 4: Export and quality

- Render editor overlays into exported documents
- Add compression and ZIP output where appropriate
- Improve keyboard and screen-reader accessibility
- Add unit, integration, and browser-level tests
- Add automated linting and build checks

## Privacy and security

PDF documents can contain confidential information. The intended design therefore
prefers local browser processing and avoids uploading document contents unless a
feature explicitly requires a server. Before a production release, the project
should document every network interaction and verify that temporary document data
is released when a session ends.

Contributors should never commit real personal, financial, legal, or otherwise
sensitive documents as test fixtures. Use generated or properly anonymized files.

## Contributing

The project is still establishing its foundation. If you contribute:

1. Create a focused branch from `main`.
2. Keep each change limited to one clear purpose.
3. Add or update tests when executable functionality is introduced.
4. Run the available lint and build checks before opening a pull request.
5. Describe the behavior, verification steps, and any known limitations in the
   pull request.

Commit messages should be concise and describe the purpose of the change. A
Conventional Commits-style format is recommended, for example:

```text
feat: add PDF rotation controls
fix: preserve overlay position while zooming
docs: document local development setup
```

## License

No license has been selected. Until a license is added, the repository remains
fully protected by copyright and no permission is granted to copy, modify, or
redistribute the code beyond what applicable law permits.
