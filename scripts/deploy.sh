#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# Deploy / update LuSnazzy Fashion House on the droplet.
# Pulls latest code, rebuilds, applies the schema, seeds, and restarts.
#
#   bash scripts/deploy.sh
# ---------------------------------------------------------------------------
set -euo pipefail

COMPOSE="docker compose -f docker-compose.prod.yml"

if [[ ! -f .env ]]; then
  echo "ERROR: .env not found. Run scripts/bootstrap-server.sh first." >&2
  exit 1
fi

# --- Fail fast on unsafe configuration, before anything starts -------------
set -a; source .env; set +a
fail() { echo "ERROR: $1" >&2; exit 1; }

[[ -n "${DOMAIN:-}" ]]            || fail "DOMAIN is not set in .env"
[[ -n "${AUTH_SECRET:-}" ]]       || fail "AUTH_SECRET is not set in .env"
[[ "${AUTH_SECRET}" != *change-me* ]] \
  || fail "AUTH_SECRET is still the development placeholder. Generate one: openssl rand -base64 48"
[[ ${#AUTH_SECRET} -ge 32 ]]      || fail "AUTH_SECRET must be at least 32 characters"
[[ -n "${POSTGRES_PASSWORD:-}" ]] || fail "POSTGRES_PASSWORD is not set in .env"
[[ "${POSTGRES_PASSWORD}" != "kachin_dev" && "${POSTGRES_PASSWORD}" != *change-me* ]] \
  || fail "POSTGRES_PASSWORD is still a development value"
[[ ${#ADMIN_PASSWORD} -ge 12 ]]   || fail "ADMIN_PASSWORD must be at least 12 characters"
echo "==> Configuration checks passed"

echo "==> Pulling latest code"
git pull --ff-only origin main

echo "==> Building images"
$COMPOSE build

echo "==> Starting database"
$COMPOSE up -d db

echo "==> Applying schema + seeding"
$COMPOSE --profile tools run --rm migrator

echo "==> Starting application and proxy"
$COMPOSE up -d app caddy

echo "==> Cleaning up old images"
docker image prune -f >/dev/null 2>&1 || true

echo ""
$COMPOSE ps
DOMAIN_VALUE="$(grep -E '^DOMAIN=' .env | cut -d'"' -f2)"
echo ""
echo "==> Deployed. https://${DOMAIN_VALUE}"
echo "    Logs: $COMPOSE logs -f app"
