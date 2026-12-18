# Moving to hchousing.com on Coolify

Keep the old MySQL resource and persistent volume. Use a separate empty MySQL resource for rehearsal and a fresh empty target for final cutover. Use the same MySQL version. These Bash commands assume official MySQL containers with MYSQL_ROOT_PASSWORD and MYSQL_DATABASE set. Compare MYSQL_DATABASE with MYSQL_DBNAME in each API configuration. Use the server terminal, outside the containers.

```bash
docker ps --format 'table {{.Names}}\t{{.Image}}'
OLD='old-mysql-container'
NEW='new-mysql-container'
for c in "$OLD" "$NEW"; do
  docker exec "$c" sh -ec 'export MYSQL_PWD="${MYSQL_ROOT_PASSWORD:?}"; mysql -uroot "${MYSQL_DATABASE:?}" -e "SELECT DATABASE(), VERSION(); SHOW TABLES"'
done
```

Confirm the source has users, properties and auth_accounts and the target has NO tables. For final cutover stop the old API and other writers first. Leave MySQL running.

```bash
set -eo pipefail
umask 077
DUMP="$HOME/hchousing-$(date +%Y%m%d-%H%M%S).sql.gz"
docker exec "$OLD" sh -ec 'export MYSQL_PWD="${MYSQL_ROOT_PASSWORD:?}"; exec mysqldump -uroot --single-transaction --quick --no-tablespaces --set-gtid-purged=OFF --skip-add-drop-table "${MYSQL_DATABASE:?}"' | gzip > "$DUMP"
gzip -t "$DUMP"
echo "$DUMP"
```

Keep a protected backup. From the repository root on the server, restore only to the new empty database. Check schema compatibility before applying 018. Do not run db:setup on an import.

```bash
mysql_in() {
  docker exec -i "$1" sh -ec 'export MYSQL_PWD="${MYSQL_ROOT_PASSWORD:?}"; exec mysql -uroot "${MYSQL_DATABASE:?}"'
}
test "$OLD" != "$NEW"
test -z "$(echo 'SHOW TABLES' | mysql_in "$NEW")"
gzip -dc "$DUMP" | mysql_in "$NEW"
for c in "$OLD" "$NEW"; do
  echo 'SELECT (SELECT COUNT(*) FROM users) users, (SELECT COUNT(*) FROM properties) properties, (SELECT COUNT(*) FROM reviews) reviews, (SELECT COUNT(*) FROM auth_accounts) accounts;' | mysql_in "$c"
done
```

Confirm counts match and the old schema matches migrations through 017. Run once on the copy.

```bash
mysql_in "$NEW" < backend/src/db/migrations/018_login_usernames.sql
echo 'DELETE FROM auth_sessions; DELETE FROM verification; UPDATE external_accounts SET invite_hash=NULL, invite_expires_at=NULL;' | mysql_in "$NEW"
```

Reissue pending agency invites. Review inherited staff access. Keep R2 objects available under the same keys. Configure a separate Redis instance. For Coolify, disable Git auto-deploy so publication finishes first. Use Compose with base directory /backend and file /compose.coolify.yml. Enable Connect to predefined network for MariaDB and Redis on the same destination. Route https://api.hchousing.com:3000 to backend. Ensure the destination can pull the GHCR image before deploying. Configure the runtime using example.env as a checklist, new MySQL credentials, a fresh BETTER_AUTH_SECRET, FRONTEND_URL=https://hchousing.com and BETTER_AUTH_URL=https://api.hchousing.com. Set Google OAuth audience to External, publish for public access and register https://api.hchousing.com/auth/callback/google using the existing client if possible.

For the Workers frontend, configure a separate Worker and cache bucket before deployment. Set NEXT_PUBLIC_API_URL=https://api.hchousing.com at build time. Point the API to Coolify and the frontend to Workers with HTTPS. Check /ready on the API, listings, photos, an existing Google account and favorites, agency access, and a new password account. Keep the old app stopped and its data backed up. If rollback is necessary, stop new writes and reconcile changes before restarting the original app.
