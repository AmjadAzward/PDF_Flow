# PDF Flow recovery

## What to protect

Keep a separate encrypted copy of the offline signing key, Keychain recovery material and backup key away from the workstation. Losing the backup key makes local snapshots unreadable. Keep the Supabase organization owner’s recovery methods separate from the app administrator’s authenticator. Keep an independent copy of this repository and its migrations.

## Application snapshots

The owner’s macOS utility reads the 32-byte hex key from the login Keychain item with service `PDF-Flow` and account `backup-key`. It requires a signed-in Supabase CLI and a trusted checkout. Before upgrades and at least weekly, run the commands below and copy the encrypted file to independent storage. This is a manual procedure.

```sh
node scripts/backup.mjs
node scripts/backup.mjs verify /path/to/snapshot.enc
```

Each verified AES-256-GCM snapshot in `~/.config/pdf-flow/backups/` covers profiles, deployment license records and security audit logs in one database query. It excludes rate-limit counters, Auth credentials, MFA factors, local PDFs, server secrets and signing keys. If data exceeds CLI response limits, use a full database dump. Never commit decrypted records.

## Recovery drill

1. Prefer a [Supabase database restore](https://supabase.com/docs/guides/platform/backups) if available. Check the actual restore window and backup availability in the project dashboard. For an independent database backup, use the [Supabase CLI backup procedure](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore), including roles, schema and data. Store dumps encrypted. Test on an isolated project before replacing production data.
2. If only an application snapshot survives, provision a clean project and apply the migrations in filename order. Recreate and verify account identities through Supabase Auth, require new passwords and MFA enrollment, and map the old user IDs to the new ones using verified email addresses. Never promote an account based only on a submitted email.
3. In a private temporary directory run `node scripts/backup.mjs extract /path/to/snapshot.enc /private/path/recovered.json` using the original project configuration. The script authenticates the snapshot and refuses to overwrite a file. Load the JSON into staging tables with a parameterized database client. Validate counts and IDs. Update existing profile rows, remap license actor IDs, preserve license IDs, hashes, status and expiry, and import audit history with unique IDs. Perform the import in a transaction. Remove decrypted temporary files once verified.
4. Restore the Edge Functions, auth settings and Vercel variables. If the project URL changed, update the registry URL and rebuild managed clients. Verify an unauthorized session is denied, a verified admin can manage licenses, a revoked key still fails and public editing works without login. Switch traffic only after these checks pass.
5. If an admin loses their authenticator, the Supabase project owner must verify their identity, revoke old sessions, reset their password and remove the lost factor in Supabase Auth. Enroll a new authenticator immediately. Never disable the server-side MFA requirement for recovery.
