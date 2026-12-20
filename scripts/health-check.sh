#!/bin/bash

set -euo pipefail

cd "$(dirname "$0")/.."

COMPOSE=(docker compose -p ecommerce-deploy -f docker-compose.deploy.yaml)

echo "Starting application health checks..."

echo "Checking frontend..."
curl -fsS --retry 10 --retry-all-errors \
  --retry-delay 5 --max-time 10 \
  http://localhost:5174 > /dev/null

echo "Frontend is healthy."

echo "Checking backend..."
curl -fsS --retry 10 --retry-all-errors \
  --retry-delay 5 --max-time 10 \
  http://localhost:8001/health

echo
echo "Backend is healthy."

echo "Checking PostgreSQL..."
"${COMPOSE[@]}" exec -T postgres \
  sh -c 'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"'

echo "PostgreSQL is healthy."

echo "Checking MinIO..."
curl -fsS --retry 10 --retry-all-errors \
  --retry-delay 5 --max-time 10 \
  http://localhost:9002/minio/health/live > /dev/null

echo "MinIO is healthy."

echo "All health checks passed successfully!"
