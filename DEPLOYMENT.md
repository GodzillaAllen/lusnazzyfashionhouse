# Deploying LuSnazzy Fashion House to a DigitalOcean droplet

Stack: **Next.js (standalone) + PostgreSQL + Caddy** (automatic HTTPS), all via Docker Compose.

```
Internet ──443──> Caddy ──> app:3000 (Next.js)
                    │            │
                    │            └──> db:5432 (PostgreSQL, private network only)
                    └── /uploads/* served from the uploads volume
```

## Prerequisites

- A droplet running Ubuntu 22.04+ (**2 GB RAM minimum** — 1 GB will OOM during `next build`).
- Your SSH key authorised on the droplet.
- A domain with an **A record pointing at the droplet's public IP**. Caddy cannot issue a certificate until DNS resolves.

## First deploy

```bash
ssh root@<DROPLET_IP>

# 1. Get the code
git clone https://github.com/GodzillaAllen/lusnazzyfashionhouse.git
cd lusnazzyfashionhouse

# 2. Prepare the server (installs Docker, firewall, generates .env secrets)
sudo bash scripts/bootstrap-server.sh shop.yourdomain.com admin@yourdomain.com
```

The bootstrap prints the **first admin password once** — copy it. It generates a
unique `AUTH_SECRET`, a strong Postgres password, and an admin password, writing
them to `.env` (mode `600`).

```bash
# 3. Build, migrate, seed, start
bash scripts/deploy.sh
```

Caddy obtains the TLS certificate automatically on first request. Visit
`https://shop.yourdomain.com`.

## Redeploying after a change

```bash
ssh root@<DROPLET_IP> "cd lusnazzyfashionhouse && bash scripts/deploy.sh"
```

Pulls `main`, rebuilds, re-applies the schema, restarts. The database, uploaded
receipts and TLS certificates all live on Docker volumes and survive redeploys.

## Backups

Self-hosted Postgres means backups are your responsibility. Install the nightly job:

```bash
cd lusnazzyfashionhouse
(crontab -l 2>/dev/null; echo "15 2 * * * cd $PWD && bash scripts/backup.sh >> backups/backup.log 2>&1") | crontab -
```

Keeps 14 daily gzipped dumps in `backups/`. Restore with:

```bash
gunzip -c backups/lusnazzy_YYYY-MM-DD_HHMM.sql.gz | \
  docker compose -f docker-compose.prod.yml exec -T db psql -U lusnazzy -d lusnazzy
```

> Copy dumps off the droplet (DO Spaces, S3) — a backup on the same disk is not a backup.

## Operations

| Task | Command (from the project dir on the droplet) |
|---|---|
| Logs | `docker compose -f docker-compose.prod.yml logs -f app` |
| Status | `docker compose -f docker-compose.prod.yml ps` |
| Restart app | `docker compose -f docker-compose.prod.yml restart app` |
| Stop all | `docker compose -f docker-compose.prod.yml down` |
| psql shell | `docker compose -f docker-compose.prod.yml exec db psql -U lusnazzy -d lusnazzy` |
| Re-run seed | `docker compose -f docker-compose.prod.yml --profile tools run --rm migrator` |

## Security notes

- **Postgres is not published to the host** — it is reachable only on the internal Docker network. There is no `ports:` entry for it by design.
- The app **refuses to boot in production** if `AUTH_SECRET` still contains `change-me`.
- The seed **refuses to run in production** without `ADMIN_PASSWORD` of 12+ characters, and **never overwrites** an existing owner's password on redeploy.
- Demo Manager/Staff accounts are **only seeded outside production**.
- Admin credentials are never rendered in the UI.
- Order tracking is rate limited to 8 attempts / 10 minutes per IP.
- The firewall allows only SSH, 80 and 443.

**Change the generated admin password after first login** (Admin → Admin Users).

## Troubleshooting

**Certificate not issued** — DNS must resolve to the droplet before Caddy can validate.
Check `dig +short shop.yourdomain.com`, then `docker compose -f docker-compose.prod.yml logs caddy`.

**Build killed / OOM on a 1 GB droplet** — add swap:
```bash
fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab
```

**Uploads disappeared** — they live in the `uploads` volume. Never run `docker compose down -v` (that deletes volumes, including the database).
