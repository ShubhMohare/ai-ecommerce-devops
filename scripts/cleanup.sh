#!/bin/bash

set -e

cd "$(dirname "$0")/.."

echo "Starting application cleanup..."

docker compose down

echo "Containers and application networks removed."
echo "Database volumes are preserved."
echo "Cleanup completed successfully."
