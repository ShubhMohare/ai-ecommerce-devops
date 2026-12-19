#!/bin/bash

set -e

cd "$(dirname "$0")/.."

echo "Starting application deployment..."

echo "Building Docker images..."
docker compose build

echo "Starting containers..."
docker compose up -d

echo "Waiting for PostgreSQL..."
for i in {1..30}
do
    if docker compose exec -T postgres sh -c 'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
    then
        break
    fi
    sleep 2
done

docker compose exec -T postgres sh -c 'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"'

echo "Applying database migrations..."
docker compose exec -T backend uv run alembic upgrade heads

echo "Checking container status..."
docker compose ps

echo "Deployment commands completed successfully."
echo "Frontend: http://localhost:5173"
echo "Backend: http://localhost:8000/docs"
