#!/bin/bash

set -euo pipefail

cd "$(dirname "$0")/.."

export IMAGE_TAG="${IMAGE_TAG:-12}"

COMPOSE=(docker compose -p ecommerce-deploy -f docker-compose.deploy.yaml)

echo "Starting application deployment..."
echo "Deploying image version: $IMAGE_TAG"

echo "Validating Docker Compose..."
"${COMPOSE[@]}" config --quiet

echo "Starting deployment containers..."
"${COMPOSE[@]}" up -d --no-build --pull never

echo "Waiting for PostgreSQL..."

for i in {1..30}
do
    if "${COMPOSE[@]}" exec -T postgres sh -c 'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
    then
        break
    fi
    sleep 2
done

"${COMPOSE[@]}" exec -T postgres sh -c 'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"'

echo "Applying database migrations..."
"${COMPOSE[@]}" exec -T backend uv run alembic upgrade heads

echo "Checking container status..."
"${COMPOSE[@]}" ps

echo "Deployment completed successfully!"
echo "Frontend: http://localhost:5174"
echo "Backend: http://localhost:8001/docs"
