<div align="center">

![PDF Flow](assets/banner.svg)

[![Live app](https://img.shields.io/badge/Open-PDF_Flow-0f766e?style=for-the-badge&logo=vercel)](https://pdf-flow-flax.vercel.app)
[![MIT license](https://img.shields.io/badge/License-MIT-be185d?style=for-the-badge)](LICENSE)
![React](https://img.shields.io/badge/React-172554?style=for-the-badge&logo=react)
![Vite](https://img.shields.io/badge/Vite-673ab7?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0369a1?style=for-the-badge&logo=tailwindcss&logoColor=white)
![PDF.js](https://img.shields.io/badge/PDF.js-c2410c?style=for-the-badge)

**Open a PDF, make changes and download a copy. All PDF tools are free to use without an account.**

[Tools](#tools) · [Quick start](#quick-start) · [Architecture](#architecture) · [Deployment](#deployment) · [Administration](#administration) · [Contributing](#contributing)

</div>

## Tools

| Task | What you can do |
| --- | --- |
| Edit | Preview pages, add text and annotations, then export a copy. |
| Organize | Merge files, split by range, extract, delete, rotate or reorder pages. |
| Create | Combine images into a PDF or scan pages with a camera. |
| Finish | Add watermarks and page numbers, compress a file or apply password protection. |
| Resume | Open [Recent drafts](https://pdf-flow-flax.vercel.app/drafts) to recover work in the same browser. |

> [!IMPORTANT]
> Drafts are stored in IndexedDB. Anyone using the same browser profile can reopen guest drafts. Delete them after working on a shared device. Drafts expire after seven days of inactivity and are cleaned up when accessed or listed. Download a copy to keep your work.

## Quick start

Use Node.js 22 and npm. The public workspace runs without Supabase credentials.

```bash
git clone https://github.com/AmjadAzward/PDF_Flow.git
cd PDF_Flow
npm ci
npm run dev
```

Open the local URL printed by Vite. Drop a PDF on the home page to start editing, or choose a tool first.

## Architecture

```mermaid
flowchart LR
    A[Local files] --> B[React workspace]
    B --> C[PDF.js preview]
    B --> D[IndexedDB drafts]
    D --> B
    B --> E[PDF processing]
    E --> F[Download]
    G[Admin dashboard] --> H[Supabase Auth and Edge Functions]
    style A fill:#0369a1,color:#fff
    style B fill:#513aca,color:#fff
    style C fill:#be185d,color:#fff
    style D fill:#0f766e,color:#fff
    style E fill:#c2410c,color:#fff
    style F fill:#166534,color:#fff
    style G fill:#334155,color:#fff
    style H fill:#047857,color:#fff
```

### Project structure

| Path | Responsibility |
| --- | --- |
| [src/App.jsx](src/App.jsx) | Routes and account access checks |
| [src/pages](src/pages) | Editor, document tools, drafts and administration |
| [src/components](src/components) | Editor canvas, toolbars, upload controls and shared UI |
| [src/hooks](src/hooks) | File selection and editing workflows |
| [src/lib/pdf](src/lib/pdf) | PDF rendering, processing, draft storage and export |
| [supabase](supabase) | Account migrations and Edge Functions |
| [tests/e2e](tests/e2e) | Playwright browser and accessibility tests |

## Deployment

Run `npm run build` and serve `dist/` over HTTPS. Use `npm run preview` to inspect the build locally. On Vercel, import the repository with the Vite preset. [vercel.json](vercel.json) handles direct links to app routes.

### Optional signed deployments

The MIT build stays free to self-host with `npm run build`. Customers who purchase a signed deployment certificate from the maintainer can build for one exact hostname. The certificate confirms that the maintainer issued it for that hostname. It does not certify the contents of a running site.

1. Give the maintainer the deployment hostname, such as `pdf.example.com`.
2. Set `PDF_FLOW_HOST` to that hostname and `PDF_FLOW_LICENSE` to the signed certificate in your build environment.
3. Run `npm run build:licensed` and deploy the resulting `dist/` directory to that hostname. On Vercel, override the build command for the licensed project.

The licensed build verifies the signature with [the public key](licensing/public.pem) and checks the hostname at runtime. Preview domains require a separate certificate or the free build. The certificate is public at `/pdf-flow-license.txt` and contains a random ID and hostname. Certificates have no expiration or remote revocation. Payment and delivery are handled manually.

#### Issuing certificates

Only the owner needs the Ed25519 private key. Keep it outside the checkout at `~/.config/pdf-flow/signing.pem` with owner-only permissions and an encrypted backup. Run this command from a trusted checkout and send the customer only its output.

```bash
npm run --silent license:issue -- pdf.example.com
```

Never place the signing key in the client, build environment or version control.

## Administration

Only account pages require sign-in. Existing users can still sign in at `/login` to access their profile and previous local drafts. Administrators can manage accounts, roles, expiration dates, passwords and device access at `/admin`. Account restrictions apply to signed-in features. Visitors retain access to the PDF tools.

For a new installation with administration enabled, follow these steps.

1. Create a Supabase project. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Set the same values in Vercel before building.
2. Apply all [database migrations](supabase/migrations) in filename order. Create the owner account in Supabase Auth and use the commented owner promotion query at the end of the [first migration](supabase/migrations/202610100001_auth_plans.sql) with the owner's email.
3. Update the project and redirect URLs in [supabase/config.toml](supabase/config.toml) for your deployment. Link the Supabase CLI to your project and deploy the functions.

```bash
supabase functions deploy auth-login
supabase functions deploy device-access
supabase functions deploy admin-users
```

Keep service credentials in Supabase. Only publishable keys belong in the browser. Retain Row Level Security and the server-side administrator checks.

## Contributing

Create a focused branch from `main`. Use generated or anonymized PDFs for tests. Describe the change, verification steps and limitations in your pull request.

```bash
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

Playwright tests desktop, tablet and mobile layouts. Account tests require dedicated test credentials from [the environment template](.env.example).

### Roadmap

- Improve keyboard navigation and screen-reader feedback in the editor.
- Expand undo and redo coverage and test exported annotations.
- Add ZIP downloads for batches of split documents.

## License

PDF Flow is open source under the [MIT License](LICENSE). You can use, modify and redistribute it, including commercially, with the license and copyright notice.
