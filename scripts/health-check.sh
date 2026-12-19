#!/bin/bash

set -e

cd "$(dirname "$0")/.."

echo "Starting application health check..."

echo "Checking frontend..."
curl -fsS --max-time 10 http://localhost:5173 > /dev/null
echo "Frontend is healthy."

echo "Checking backend..."
curl -fsS --max-time 10 http://localhost:8000/products?limit=1 > /dev/null
echo "Backend is healthy."

echo "Checking PostgreSQL..."
docker compose exec -T postgres sh -c 'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
echo "PostgreSQL is healthy."

echo "All configured health checks passed."
