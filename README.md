<div align="center">

![PDF Flow](assets/banner.svg)

[![Live app](https://img.shields.io/badge/Open-PDF_Flow-0f766e?style=for-the-badge&logo=vercel)](https://pdf-flow-flax.vercel.app)
[![MIT license](https://img.shields.io/badge/License-MIT-be185d?style=for-the-badge)](LICENSE)
![React](https://img.shields.io/badge/React-172554?style=for-the-badge&logo=react)
![Vite](https://img.shields.io/badge/Vite-673ab7?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0369a1?style=for-the-badge&logo=tailwindcss&logoColor=white)
![PDF.js](https://img.shields.io/badge/PDF.js-c2410c?style=for-the-badge)

[![Continuous integration](https://github.com/AmjadAzward/PDF_Flow/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/AmjadAzward/PDF_Flow/actions/workflows/ci.yml)
![Local processing](https://img.shields.io/badge/PDF_processing-In_your_browser-0f766e)
![Access](https://img.shields.io/badge/All_PDF_tools-No_account_required-6d28d9)

**Edit, organize and export PDFs in your browser. All PDF tools are free to use without an account.**

[Open PDF Flow](https://pdf-flow-flax.vercel.app) · [Tools](#tools) · [Privacy](#privacy-and-redaction) · [Quick start](#quick-start) · [Architecture](#architecture) · [Deployment](#deployment) · [Administration](#administration) · [Licensing](#managed-deployment-licenses) · [Contributing](#contributing)

</div>

## Tools

Drop a PDF on the home page to open the editor, or choose a tool first. Download the finished copy to keep it.

| Task | What you can do |
| --- | --- |
| Edit and sign | Add text, images, shapes, drawings and signatures. Fill existing form fields. |
| Organize pages | [Merge](https://pdf-flow-flax.vercel.app/merge), [split](https://pdf-flow-flax.vercel.app/split), extract, delete, crop, rotate or reorder pages. |
| Scan and convert | Capture pages with a camera, combine images into a PDF, export page images or extract text with OCR. |
| Prepare a document | Add watermarks, headers, footers and page numbers. Compress files or apply password protection. |
| Review and redact | Compare page text, edit metadata, find searchable text or manually mark sensitive areas. |
| Resume work | Open [Recent drafts](https://pdf-flow-flax.vercel.app/drafts) in the same browser profile. |

## Privacy and redaction

PDF Flow processes document contents locally. The account and licensing services do not receive your PDFs. Hosting, sign-in, license checks and downloads of OCR resources can still generate network requests. See the [privacy notice](https://pdf-flow-flax.vercel.app/privacy.html).

| Editing mode | Where your work goes |
| --- | --- |
| Guest | Drafts are saved in IndexedDB. Anyone using the same browser profile can reopen guest drafts. |
| Signed in | Each account has a separate local draft list. These drafts do not sync between devices. |
| Private mode | The editor keeps work in memory for this tab. Download before refreshing or closing it. |

Turn on **Private mode** on the home page before opening a sensitive file. It leaves earlier drafts and downloads in place. Drafts older than seven days are removed when opened or listed. Older signed-in drafts without an owner ID remain hidden until site data is cleared.

> [!IMPORTANT]
> **Before sharing a redacted file**, use the editor’s **Redact** tool and check every exported page. Ordinary shapes and older cover boxes can leave text underneath. Redraw those boxes with Redact. Search & Redact can miss scans and unusual layouts.

Redaction exports rebuild all pages as images. This removes selectable text and interactive form fields from the exported copy. The original and any saved draft still contain the sensitive information.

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
    B -->|Standard mode| D[Local IndexedDB drafts]
    B -->|Private mode| I[Tab memory]
    D --> B
    B --> E[PDF processing]
    E --> F[Download]
    G[Admin dashboard] --> H[Supabase Auth and Edge Functions]
    style I fill:#7e22ce,color:#fff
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
| [supabase](supabase) | Database migrations, access policies and Edge Functions |
| [licensing](licensing) | Managed builds and legacy offline certificates |
| [tests/security.mjs](tests/security.mjs) | Redacted PDF output and draft isolation checks |
| [tests/e2e](tests/e2e) | Playwright browser and accessibility tests |

## Deployment

Run `npm run build` and serve `dist/` over HTTPS. Use `npm run preview` to inspect the build locally. On Vercel, import the repository with the Vite preset. [vercel.json](vercel.json) handles direct links to app routes.

| Build command | When to use it |
| --- | --- |
| `npm run build` | Public and self-hosted installations. No license key or Supabase setup is required for PDF tools. |
| `npm run build:licensed` | Managed installations with an online certificate for one hostname. |
| `npm run build:offline` | Existing installations with a legacy signed certificate. |

## Administration

The public PDF tools run independently of account services. With Supabase configured, users can sign in at `/login` to access their profiles. Administrators can manage accounts, expiry dates, passwords, device access and deployment licenses at `/admin`.

### First administrator sign-in

1. Open `/admin` and sign in with the administrator email and password.
2. Select **Set up authenticator**. Scan the private QR code with your authenticator app.
3. Enter the six-digit code. Keep a secure backup of your authenticator.

The admin functions and database policies require a verified second factor for privileged operations. **Recent security activity** records account and login events, license issuance, pauses, reactivations, expiry changes and revocations.

### Set up your own Supabase project

1. Create a project and update the project reference, site URL and redirect URLs in [supabase/config.toml](supabase/config.toml). Enable TOTP enrollment and verification in Supabase Auth. Disable public registration for administrator-managed accounts.
2. Apply all [database migrations](supabase/migrations) in filename order. Create the owner account in Supabase Auth and run the commented promotion query at the end of the [first migration](supabase/migrations/202610100001_auth_plans.sql) with the owner’s email.
3. Copy [.env.example](.env.example) to `.env.local`. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` locally and in your deployment environment. Keep service credentials in Supabase.
4. Replace `YOUR_PROJECT_REF` with your own project reference and deploy the functions. Rebuild the app after setting the environment variables.

```bash
npx supabase login
npx supabase functions deploy auth-login device-access admin-users deployment-licenses --remote=YOUR_PROJECT_REF --use-api
```

### Backups and recovery

The [macOS backup utility](scripts/backup.mjs) creates and verifies encrypted snapshots of profiles, deployment licenses and security audit logs. Run it manually from a trusted checkout after configuring the CLI and Keychain as described in the [recovery guide](RECOVERY.md).

```bash
node scripts/backup.mjs
node scripts/backup.mjs verify /path/to/snapshot.enc
```

Keep an independent encrypted copy and protect the recovery key separately. Application snapshots exclude Supabase Auth credentials, MFA factors, signing keys, server secrets and local PDFs.

## Managed deployment licenses

The default `npm run build` works without a license or network check. The MIT source remains available for modification and self-hosting. The optional service authorizes managed builds and publishes a live record of the registered hostname. It cannot prevent someone from modifying a client, copying files or using the free build.

### Issuer setup

Complete the [Supabase setup](#set-up-your-own-supabase-project) first. Existing registries need both the [license schema](supabase/migrations/202612130001_deployment_licenses.sql) and the [admin security migration](supabase/migrations/202612130002_admin_security.sql). For an independent registry, change the issuer URL in [online.mjs](licensing/online.mjs) before building.

In the issuer's free installation, sign in at `/admin`, open **Deployment licenses**, enter the hostname and expiry, then select **Issue key**. Store the one-time key securely and deliver it privately. The database stores its SHA-256 hash. Revoke and replace a lost key. Payment and delivery are manual.

Pause and activate are reversible. Revocation is permanent. Changing expiry does not reactivate a paused license. The dashboard shows successful build authorizations and the most recent authorization time. These counts include rebuilds and authorizations followed by a failed bundle step.

### Customer setup

1. Set `PDF_FLOW_HOST` to the exact hostname, for example `pdf.example.com`, without a scheme, path or port.
2. Store the issued `PDF_FLOW_LICENSE` as a private build environment variable. Keep it out of source control and never use a `VITE_` prefix. The build reads exported process variables directly.
3. Run `npm run build:licensed` and deploy `dist/` to that hostname. On Vercel set the build command and both production environment variables. Use the free build for unrelated preview domains.

The build sends the hostname and key to the issuer over HTTPS. Only the hostname, public certificate ID and verification URL reach the site. Open `/pdf-flow-license.txt` for the issuer verification URL. A valid response confirms the registry entry for the claimed hostname. It does not verify domain ownership or the integrity of the deployed code.

On each full page load the licensed site checks the hostname and public ID with the issuer. This request exposes the visitor's IP address to the service and sends no PDFs. If the service is unavailable, the licensed site offers a retry. Revocation, pause and expiry block new authorizations and subsequent page loads. Existing editing sessions continue.

### Legacy offline certificates

Previously issued Ed25519 certificates use `npm run build:offline` with the original environment variables. They have no remote expiry or revocation. Never use a managed key with the offline build. The offline signing key stays at `~/.config/pdf-flow/signing.pem` on the owner's computer. Keep an encrypted backup. The online service does not need this file.

## Contributing

Create a focused branch from `main`. Use generated or anonymized PDFs for tests. Describe the change, verification steps and limitations in your pull request.

```bash
npm audit --omit=dev --audit-level=high
npm run lint
npm run typecheck
npm run test:unit
npm run test:license
npm run build
npx playwright install chromium
node tests/security.mjs
npm run test:e2e
```

[GitHub Actions](.github/workflows/ci.yml) runs the production dependency audit, license tests, lint, type checks, build, security checks and Playwright tests. The security checks inspect generated PDF output and verify that accounts cannot open each other’s drafts through the app.

Playwright covers desktop, tablet and mobile layouts. Account tests skip when their dedicated test credentials are absent. See [the environment template](.env.example) and [admin test setup](tests/e2e/admin-auth.spec.js). Never commit credentials, session data or real customer documents.

### Roadmap

- Improve keyboard navigation and screen-reader feedback in the editor.
- Expand undo and redo coverage and test exported annotations.
- Add ZIP downloads for batches of split documents.

## License

PDF Flow is open source under the [MIT License](LICENSE). You can use, modify and redistribute it, including commercially, with the license and copyright notice.
