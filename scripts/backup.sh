#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# Nightly database backup. Keeps the last 14 daily dumps.
# Install with:
#   (crontab -l 2>/dev/null; echo "15 2 * * * cd $PWD && bash scripts/backup.sh >> backups/backup.log 2>&1") | crontab -
# ---------------------------------------------------------------------------
set -euo pipefail

cd "$(dirname "$0")/.."
set -a; source .env; set +a

STAMP="$(date +%Y-%m-%d_%H%M)"
OUT="backups/lusnazzy_${STAMP}.sql.gz"
mkdir -p backups

docker compose -f docker-compose.prod.yml exec -T db \
  pg_dump -U "${POSTGRES_USER}" -d "${POSTGRES_DB}" | gzip > "$OUT"

echo "$(date -Is) backup written: ${OUT} ($(du -h "$OUT" | cut -f1))"

# Retention: keep 14 most recent
ls -1t backups/lusnazzy_*.sql.gz 2>/dev/null | tail -n +15 | xargs -r rm --
