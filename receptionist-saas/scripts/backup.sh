#!/usr/bin/env bash
# Dumps the public schema to a timestamped .sql file.
# Usage: ./scripts/backup.sh
# Requires: pg_dump, DATABASE_URL set in environment

set -euo pipefail

if [ -z "${DATABASE_URL:-}" ]; then
  echo "Error: DATABASE_URL is not set" >&2
  exit 1
fi

TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="./backups"
OUTPUT_FILE="${BACKUP_DIR}/backup_${TIMESTAMP}.sql"

mkdir -p "$BACKUP_DIR"

echo "Starting backup to ${OUTPUT_FILE}..."

pg_dump \
  --no-owner \
  --no-acl \
  --schema=public \
  --format=plain \
  "${DATABASE_URL}" \
  > "${OUTPUT_FILE}"

# Compress to save space
gzip "${OUTPUT_FILE}"
echo "Backup complete: ${OUTPUT_FILE}.gz"

# Keep last 30 backups, delete older ones
find "${BACKUP_DIR}" -name "backup_*.sql.gz" -type f | sort -r | tail -n +31 | xargs -r rm
echo "Pruned old backups. $(ls "${BACKUP_DIR}"/*.gz 2>/dev/null | wc -l) backups retained."
