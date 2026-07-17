#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# One-time droplet preparation for LuSnazzy Fashion House.
# Installs Docker, configures the firewall, and generates a .env with strong
# random secrets. Safe to re-run: it never overwrites an existing .env.
#
#   sudo bash scripts/bootstrap-server.sh <domain> <admin-email>
# ---------------------------------------------------------------------------
set -euo pipefail

DOMAIN="${1:-}"
ADMIN_EMAIL="${2:-admin@lusnazzyfashionhouse.com}"

if [[ -z "$DOMAIN" ]]; then
  echo "Usage: sudo bash scripts/bootstrap-server.sh <domain> [admin-email]" >&2
  exit 1
fi

echo "==> Updating packages"
apt-get update -y

echo "==> Installing Docker (if missing)"
if ! command -v docker >/dev/null 2>&1; then
  curl -fsSL https://get.docker.com | sh
else
  echo "    Docker already installed: $(docker --version)"
fi

echo "==> Configuring firewall (SSH + HTTP + HTTPS only)"
if command -v ufw >/dev/null 2>&1; then
  ufw allow OpenSSH   || true
  ufw allow 80/tcp    || true
  ufw allow 443/tcp   || true
  ufw --force enable  || true
  ufw status verbose || true
else
  echo "    ufw not present; skipping firewall config"
fi

echo "==> Generating .env"
if [[ -f .env ]]; then
  echo "    .env already exists — leaving it untouched."
else
  AUTH_SECRET="$(openssl rand -base64 48 | tr -d '\n/+=' | cut -c1-64)"
  POSTGRES_PASSWORD="$(openssl rand -base64 32 | tr -d '\n/+=' | cut -c1-32)"
  ADMIN_PASSWORD="$(openssl rand -base64 24 | tr -d '\n/+=' | cut -c1-20)"

  cat > .env <<EOF
DOMAIN="${DOMAIN}"

POSTGRES_USER="lusnazzy"
POSTGRES_PASSWORD="${POSTGRES_PASSWORD}"
POSTGRES_DB="lusnazzy"

AUTH_SECRET="${AUTH_SECRET}"

ADMIN_EMAIL="${ADMIN_EMAIL}"
ADMIN_PASSWORD="${ADMIN_PASSWORD}"

NEXT_PUBLIC_SITE_NAME="LuSnazzy Fashion House"
NEXT_PUBLIC_DEFAULT_LOCALE="en"
EOF
  chmod 600 .env

  echo ""
  echo "    ------------------------------------------------------------"
  echo "    FIRST ADMIN LOGIN — copy this now, it is shown only once:"
  echo "      URL:      https://${DOMAIN}/admin"
  echo "      Email:    ${ADMIN_EMAIL}"
  echo "      Password: ${ADMIN_PASSWORD}"
  echo "    ------------------------------------------------------------"
  echo "    (Stored in .env, mode 600. Change it after first login.)"
  echo ""
fi

mkdir -p backups
echo "==> Bootstrap complete. Next: bash scripts/deploy.sh"
