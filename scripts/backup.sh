#!/bin/bash

set -e

cd "$(dirname "$0")/.."

umask 077

mkdir -p backups

BACKUP_FILE="backups/postgres_$(date +%Y-%m-%d_%H-%M-%S).sql"

echo "Starting PostgreSQL database backup..."

if docker compose exec -T postgres sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB"' > "$BACKUP_FILE"
then
    echo "Database backup completed successfully."
    echo "Backup saved at: $BACKUP_FILE"
else
    rm -f "$BACKUP_FILE"
    echo "Database backup failed."
    exit 1
fi
