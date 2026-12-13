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

Turn on **Private mode** before opening a sensitive PDF to skip local draft storage for this tab. Signed-in drafts are separated by account. Older unassigned drafts are hidden and remain in browser storage until site data is cleared.

Use the Redact tool to permanently mask content in new image-only exports. Redraw old cover boxes and check the output before sharing. A draft retains the original content. See the [privacy notice](public/privacy.html) and [recovery guide](RECOVERY.md).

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

### Managed deployment licenses

The default `npm run build` works without a license or network check. The MIT source remains available for modification and self-hosting. The optional service authorizes managed builds and publishes a live record of the registered hostname. It cannot prevent someone from modifying a client, copying files or using the free build.

#### Issuer setup

Use the issuer's Supabase project for the license registry. For an existing project, apply [the license migration](supabase/migrations/202612130001_deployment_licenses.sql) once and deploy the function. For a new project, apply all migrations in order as described below. If you operate an independent registry, change the issuer URL in [online.mjs](licensing/online.mjs) to your project.

```bash
npx supabase login
npx supabase functions deploy deployment-licenses --remote=YOUR_PROJECT_REF --use-api
```

In the issuer's free installation, sign in at `/admin`, open **Deployment licenses**, enter the hostname and expiry, then select **Issue key**. Store the one-time key securely and deliver it privately. The database stores its SHA-256 hash. Revoke and replace a lost key. Payment and delivery are manual.

Pause and activate are reversible. Revocation is permanent. Changing expiry does not reactivate a paused license. The dashboard shows successful build authorizations and the most recent authorization time. These counts include rebuilds and authorizations followed by a failed bundle step.

#### Customer setup

1. Set `PDF_FLOW_HOST` to the exact hostname, for example `pdf.example.com`, without a scheme, path or port.
2. Store the issued `PDF_FLOW_LICENSE` as a private build environment variable. Keep it out of source control and never use a `VITE_` prefix. The build reads exported process variables directly.
3. Run `npm run build:licensed` and deploy `dist/` to that hostname. On Vercel set the build command and both production environment variables. Use the free build for unrelated preview domains.

The build sends the hostname and key to the issuer over HTTPS. Only the hostname, public certificate ID and verification URL reach the site. Open `/pdf-flow-license.txt` for the issuer verification URL. A valid response confirms the registry entry for the claimed hostname. It does not verify domain ownership or the integrity of the deployed code.

On each full page load the licensed site checks the hostname and public ID with the issuer. This request exposes the visitor's IP address to the service and sends no PDFs. If the service is unavailable, the licensed site offers a retry. Revocation, pause and expiry block new authorizations and subsequent page loads. Existing editing sessions continue.

#### Legacy offline certificates

Previously issued Ed25519 certificates use `npm run build:offline` with the original environment variables. They have no remote expiry or revocation. Never use a managed key with the offline build. The offline signing key stays at `~/.config/pdf-flow/signing.pem` on the owner's computer. Keep an encrypted backup. The online service does not need this file.

## Administration

Administrators must enroll an authenticator app at `/admin` and verify a six-digit code. The admin functions and profile policies require a verified second factor. Only account pages require sign-in. Existing users can still sign in at `/login` to access their profile and account-specific local drafts. Administrators can manage accounts, roles, expiration dates, passwords and device access at `/admin`. Account restrictions apply to signed-in features. Visitors retain access to the PDF tools.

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
npm run test:license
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
