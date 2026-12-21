# High Country Housing

High Country Housing grew out of the App State CIS 4850 team project.

The production domain is `https://hchousing.com`, with the API at
`https://api.hchousing.com`. Before launching the new domains:

1. Register the domain and configure DNS and HTTPS for both hosts. Attach
   `hchousing.com` to the existing frontend worker and route `api.hchousing.com`
   to the backend.
2. Build the frontend with `NEXT_PUBLIC_SITE_URL=https://hchousing.com` and
   `NEXT_PUBLIC_API_URL=https://api.hchousing.com`.
3. Set the backend's `FRONTEND_URL=https://hchousing.com` and
   `BETTER_AUTH_URL=https://api.hchousing.com`.
4. Update the Google OAuth consent screen name to High Country Housing, add
   `https://hchousing.com` as an authorized JavaScript origin, and register
   `https://api.hchousing.com/auth/callback/google` as an authorized redirect URI.
5. Deploy both services, verify sign-in on the new domain, then redirect the old
   frontend domain to `https://hchousing.com`, preserving paths and query strings.

Use Bun 1.4.5 for both packages and Node.js 24 for the frontend. Run `bun install --frozen-lockfile` in each of
`frontend` and `backend`, then `bun run dev` in separate terminals.

The packages are `high-country-housing` (frontend) and
`high-country-housing-backend` (backend). Existing worker, storage bucket, and
database identifiers retain their legacy names so deployments continue using
the same resources. Avatar seeds, saved map preference keys, and proxy header
names also remain stable for compatibility.

The backend image name follows the GitHub repository name. For
`high-country-web/high-country-housing`, new workflow runs publish
`ghcr.io/high-country-web/high-country-housing-backend`. Update the image
reference in Coolify or `BACKEND_IMAGE` when deploying a release from the renamed
repository; existing images are not renamed automatically. See
[backend deployment](backend/DEPLOYMENT.md).

Domain registration, DNS, OAuth settings, and live deployment are separate from
these repository changes.

Staff user management supports User, Property Manager, and Staff roles, including
promotion and demotion, account suspension, individual property grants, and
agency-wide property grants. Property Manager accounts cannot submit resident
reviews.
Create external accounts at `/staff/users/new`, privately share the returned
24-hour, single-use password setup link, and assign access from the user editor.
Account owners choose their own passwords. Staff can issue replacement links for
password resets. Anyone can register with a username, email and password or
sign in with a verified Google account from any domain. Password accounts must
verify their email before signing in; verification emails use Cloudflare Email
Service. See [email setup](backend/DEPLOYMENT.md#cloudflare-verification-emails).
Suspensions and credential resets revoke active sessions. Account email addresses remain read-only.

Agency grants apply dynamically to properties whose current `agency_id` matches
the grant. Removing an agency grant or reassigning a property's agency removes
inherited access; individual property grants remain separate. Property editors
cannot change a property's managing agency. These assignments provide the access
boundary for future agency analytics; no traffic analytics are collected yet.

Before deploying this version to an existing database, run migration 011 to add
the Property Manager role and migrate existing scoped editors. New database
setup includes the role automatically. Deploy the frontend and backend together. The staff
dashboard uses `/staff/dashboard` for pending suggestion/review counts, audit
fixes, and total agencies/users. All dashboard cards share one layout.

`/account` previews the latest five listing suggestions, with full paginated
history at `/account/submissions`. History includes pending, approved, and
rejected property and agency suggestions and is private to the submitting user.
Reviews remain separate.

Staff can edit existing layouts from each property's Floor plans tab. The staff
dashboard's Setup audit card counts individual missing setup details across draft
and published properties and agencies. `/staff/audit` lists each fix and links to
its editor; archived properties are excluded.

Both `/submit` forms require an explicit agreement to the Terms of Use and
acknowledgment of the Privacy Policy. The backend verifies the current versions
and stores the authenticated account's first acceptance time for each policy
version pair. Before deploying these changes to an existing database, run
`bun run db:legal` from `backend` (migration 007). New database setups include the
table automatically. Update the version constants in
`backend/src/routes/submission-terms.ts` whenever either published policy changes.

The home page requests six random published properties on each load, with a
Shuffle places button to refresh the selection. Listings without photos or
reviews remain eligible; cards select a random photo when available. Recently
reviewed, top rated, and sponsored sections appear separately.

Search and property browsing support monthly rent ranges (per bedroom or whole
unit), listed AppalCART routes, minimum published review counts, and minimum
average ratings. Filters persist in the URL and apply before the result limit.
Price ranges match overlapping advertised floor plan ranges and exclude unknown
prices. Route assignments do not guarantee a nearby stop or walking distance.
Deploy frontend and backend together for these filters.

Parking can be recorded as free, a monthly fee, or a one-time fee in the property
editor and filtered in search. Unverified parking remains blank and does not match
a specific parking filter. Before deploying, apply
`backend/src/db/migrations/013_property_parking.sql` to existing databases; new
database setup includes the column.

New accounts see a welcome guide explaining their generated public profile,
staff access to account email, and suggested next steps. Completion is stored
per account and the guide can be reopened in My Account. Before deploying this
feature, run `bun run db:onboarding` from `backend` to apply
`backend/src/db/migrations/014_account_onboarding.sql` to existing
databases, then deploy the backend and frontend together. The migration marks
existing profiles as complete so returning users are not interrupted. New
database setup includes the completion column.

`/sitemap.xml` includes public pages, all published properties, and agencies with
published properties. `/robots.txt` advertises the sitemap. The sitemap fetches
the backend's `/sitemap` catalog and can be cached for one hour (with up to one
additional hour while revalidating).

Set `NEXT_PUBLIC_SITE_URL` before building the frontend when using a different
domain. It controls sitemap URLs, canonical links, and Open Graph page URLs;
the default is `https://hchousing.com`.
Deploy the backend and frontend together so the random listing option and
sitemap catalog endpoint are available.

Property detail pages fetch the public listing on the server with a ten-second
timeout. Their initial HTML includes the listing, its title and description, and
an absolute photo URL for social previews. Missing listings return 404; backend
failures return a retryable 503. These pages are not cached, so publication
changes take effect on the next request. Reviews and account controls remain
interactive in the browser.

The default search description describes housing in Boone, and social previews
fall back to the existing home page background photo when no property photo is
available.

### Refresh AppalCART map data

From `frontend`, run `bun run data:appalcart` to download the current GTFS feed,
or `bun run data:appalcart /path/to/gtfs.zip` to use a local feed. The Node.js
updater writes `frontend/src/data/appalcart.json`, preserving route shapes and
stop associations while excluding Game Day and Night Owl services. Requires
Node.js 20 or newer.

Map layer visibility and bus route selections are remembered in this browser.
Enable bus routes and select multiple routes in the Map layers panel.

Before deploying parking prices to an existing database, run `bun run db:parking`
from `backend` (or apply migration `015_property_parking_prices.sql` once). The
migration adds optional prices and notes; existing parking types remain intact.
Map settings are saved on the current device and browser, including an empty bus
route selection. Clear selects no routes; turning the bus layer off retains the
selected routes for next time.

## Rentals available now

`/rentals` shows current openings with rent, bedroom/bathroom counts, and a
contact website. Staff can manage them at `/staff/rentals`, either linked to
an existing catalog property or as a standalone rental. Draft, future, rented,
and expired listings stay off the public page. Run `bun run db:rentals` from
`backend/` before deploying. See [rental setup](backend/DEPLOYMENT.md#rentals-available-now).
