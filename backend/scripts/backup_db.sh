#!/bin/sh
set -eu

BACKUP_DIR="${BACKUP_DIR:-/backups}"
TIMESTAMP="$(date +%Y%m%d-%H%M%S)"
FILE_NAME="${POSTGRES_DB:-crm_db}-${TIMESTAMP}.sql.gz"

mkdir -p "$BACKUP_DIR"

PGPASSWORD="${POSTGRES_PASSWORD:-crm_password}" pg_dump \
  --host "${POSTGRES_HOST:-db}" \
  --port "${POSTGRES_PORT:-5432}" \
  --username "${POSTGRES_USER:-crm_user}" \
  --dbname "${POSTGRES_DB:-crm_db}" \
  --no-owner \
  --no-privileges \
  | gzip > "${BACKUP_DIR}/${FILE_NAME}"

find "$BACKUP_DIR" -type f -name "*.sql.gz" -mtime +"${BACKUP_RETENTION_DAYS:-14}" -delete

echo "Backup created: ${BACKUP_DIR}/${FILE_NAME}"
