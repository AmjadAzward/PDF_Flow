# PDF Flow

PDF Flow is a planned browser-based workspace for viewing, editing, organizing,
and exporting PDF documents. The project aims to bring frequently used PDF tools
into one approachable interface while keeping document processing in the browser
wherever an operation can be performed safely on the client.

> [!IMPORTANT]
> PDF Flow is in active development. Its core browser-based tools are runnable;
> the advanced visual editor and account experience remain planned work.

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

Supabase provides registration, login, email verification and password recovery.
Every account receives the complete PdfFlow toolset. Profiles carry an admin or
user role, while Row Level Security and a server-side Edge Function protect
privileged account-management operations.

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
|-- supabase/                     Database migrations and secure Edge Functions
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
- The responsive landing page and local PDF file picker are implemented.
- The Vite development and production build configuration is operational.
- Local PDF merge, range extraction, rotation, optimization, watermarking, text
  stamping, and page numbering are implemented.
- Selected PDFs can be previewed in the browser before processing.
- The admin dashboard creates accounts and manages roles, status, and password-reset emails.
- `createPageUrl` provides a small page-name-to-URL helper.
- Authenticated users receive access to the complete toolset.
- No automated tests or continuous-integration workflow are configured.

This status section is intentionally explicit so contributors do not mistake the
scaffold for a working release.

## Getting started

Install the dependencies and start the local Vite development server:

```bash
git clone https://github.com/AmjadAzward/PDF_Flow.git
cd PDF_Flow
npm install
npm run dev
```

### Supabase authentication setup

1. Create a Supabase project and copy `.env.example` to `.env.local`.
2. Add the project URL and publishable key to `.env.local`.
3. Run `supabase/migrations/202610100001_auth_plans.sql` in the Supabase SQL editor.
4. Register the owner account, then run the final commented SQL statement in the migration with the owner's email to grant admin access.
5. Deploy the admin function with `supabase functions deploy admin-users`.
6. Add the local and production `/reset-password` URLs to the Supabase Auth redirect allow list.

The browser receives only the publishable key. User creation, deletion, role changes and plan changes run in the server-side Edge Function using Supabase-managed secrets.

Create an optimized production build with:

```bash
npm run build
```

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
