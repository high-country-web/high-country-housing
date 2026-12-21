# Backend deployment

## Deploy the GHCR image in Coolify

The **Backend production image** workflow builds the Node 24 image on GitHub's
Linux runner. Run it manually with **Run workflow** on `main`; automatic push
and pull request triggers are currently disabled. Successful builds on `main`
publish Linux amd64 images to
`ghcr.io/high-country-web/high-country-housing-backend` with `latest` and
`sha-<commit>` tags. The workflow derives this path from the lowercase GitHub
repository name, so a repository rename changes the image path for future
builds. The workflow summary includes the immutable image digest.

When moving from a previous repository name, update the Coolify image reference
or Compose `BACKEND_IMAGE` to the new release reference after the first
successful publish. Existing GHCR packages and deployed images keep their old
names. Preserve the previous release reference for rollback.

1. Create a **Docker Image** application in Coolify. Use the GHCR image and the
   `latest` tag for automatic redeploys, or select a release by tag or digest.
   If the package is private, configure GHCR pull credentials with access to
   the package. Confirm the Coolify host supports Linux amd64.
2. Set **Ports Exposes** to `3000` and attach the existing API domain to the
   Coolify proxy for HTTPS. The image starts with `NODE_ENV=production` and
   `PORT=3000`. Keep the exposed port in sync if overriding `PORT`.
3. Add the backend configuration from [example.env](example.env) as **runtime**
   environment variables. Use MySQL and Redis addresses reachable from the
   container. Use service names on a shared network or private addresses.
   Loopback inside the container refers to the API container itself.
4. Preserve the existing `BETTER_AUTH_SECRET`, `AUTH_PROXY_SECRET` if configured,
   Google OAuth credentials, and R2 settings. Use the public HTTPS origins for
   `FRONTEND_URL` and `BETTER_AUTH_URL`. Configure `TRUST_PROXY` for the new
   proxy topology. If the API hostname changes, update the frontend's backend
   configuration and the Google OAuth redirect at
   `https://<api-host>/auth/callback/google`.
5. Apply pending migrations to the existing MySQL database before releasing code
   that depends on them, including
   [009_property_daily_views.sql](src/db/migrations/009_property_daily_views.sql)
   for listing analytics and
   [011_property_manager_role.sql](src/db/migrations/011_property_manager_role.sql)
   for explicit User, Property Manager, and Staff roles. Apply
   [012_property_engagement.sql](src/db/migrations/012_property_engagement.sql)
   for website clicks and phone taps. The API image expects an initialized database.
   For user reports about outdated property details, run
   `bun run db:property-corrections` from `backend/` before deploying the API.
6. Deploy and check the application in Coolify. The image checks `GET /ready`,
   which probes MySQL and Redis. Before switching the public API domain, verify
   readiness and a public catalog request through the new route. After switching
   the domain, verify sign-in and an image upload. Keep the prior working release
   reference for rollback.

For automatic redeploys, copy the application-specific **Deploy Webhook** into
the GitHub Actions secret `COOLIFY_DEPLOY_WEBHOOK` and store a Coolify token with
deploy permission in `COOLIFY_API_TOKEN`. The workflow sends the webhook after
publishing the image. Keep the Coolify application on `latest` for that flow.
With both secrets unset, the image is published for manual deployment. For a
rollback, disable webhook-driven redeploys while pinning the previous release.

See [Coolify Docker Image deployments](https://coolify.io/docs/applications/deployments/docker-image)
and [Coolify deploy webhooks](https://coolify.io/docs/core/automation/deploy-webhooks).

## Build from Git in Coolify

Choose the **Dockerfile** build pack with Base Directory `/backend`, Dockerfile
Location `/Dockerfile`, and Ports Exposes `3000`. Use the same runtime
configuration and health check as the image deployment. Coolify runs the image's
default command. [Coolify Dockerfile deployments](https://coolify.io/docs/applications/builds/dockerfile)

## Run with standalone Compose

From `backend/`, put the runtime variables in `.env` and set `BACKEND_IMAGE`
to the GHCR release reference. Then run:

```sh
docker compose -f compose.production.yml config --quiet
docker compose -f compose.production.yml pull
docker compose -f compose.production.yml up -d --wait --wait-timeout 120
```

Compose binds the API to host loopback on port `3001` by default. Set
`BACKEND_HOST_PORT` to change the port used by your reverse proxy.

## Cloudflare verification emails

Before deploying this version, set these backend secrets in Coolify:

- `CLOUDFLARE_ACCOUNT_ID`: the account containing your sending domain.
- `CLOUDFLARE_EMAIL_API_TOKEN`: an API token with **Email Sending: Edit** permission for that account.
- `EMAIL_FROM`: your onboarded sending address, for example `noreply@hchousing.com`.

In Cloudflare, open **Compute → Email Service → Email Sending** and onboard
`hchousing.com` (or your chosen sending subdomain). Confirm that the requested
DNS records are active. Sending to arbitrary users requires Workers Paid;
Workers Free limits sending to verified destination addresses. See the
[Cloudflare setup guide](https://developers.cloudflare.com/email-service/get-started/send-emails/).
The backend uses the REST API, so it does not need a separate email Worker.
Keep the API token in backend environment variables only.

Password accounts (including existing username and external accounts) must verify
their email before signing in. Google accounts continue using Google's verified
email status. Registration sends a one-hour verification link. Verification
returns to the sign-in page; it does not automatically sign the user in. The
sign-in page also provides a resend form for expired links and existing accounts.
Existing unverified sessions lose access until verification. No auth database
migration is needed.

After deploying, test with a real inbox: register a password account, confirm
sign-in is blocked before verification, open the email link, then sign in.
Also test resend, an expired link, and Google sign-in. Check Cloudflare's Email
Sending activity if messages do not arrive. Local tests mock delivery and do
not establish live deliverability.

## Rentals available now

Before deploying the rental routes, run `bun run db:rentals` from the backend
with the target database environment configured, or apply
`src/db/migrations/019_rental_listings.sql` once. The migration script preserves
an existing rental table; `db:setup` includes the table for fresh databases.

For an internal Coolify database, run the migration inside the backend container;
no public database port or local connection is needed. Build and deploy the updated
backend image first (it includes this migration script and SQL file), then open
the backend application's **Terminal** in Coolify, select its running container
in **Shell** mode, and run:

```sh
cd /app
bun run db:rentals
```

The script uses the container's existing `MYSQL_*` environment variables. Success
prints `Rental listings storage is ready.` Run this before deploying the frontend
that exposes the rentals feature. It creates the new table without changing
existing property or user records. Re-running it skips an existing rental table.
See [Coolify's terminal guide](https://coolify.io/docs/core/infrastructure/servers/web-terminal).

Staff manage openings at `/staff/rentals`. Link to an existing catalog property
or leave the property empty for a standalone rental. Each opening includes rent
and its basis, bedrooms/bathrooms, a move-in date, posting expiry, and a contact
website. Draft, future, expired, and rented openings stay off `/rentals`; linked
properties must also be published. Date boundaries use the database's current
date. Openings default to draft and the form suggests a 30-day posting period.
Mark a filled opening rented or edit and renew its expiry after reconfirming it.
Property managers and public submissions are not enabled for this first version.
