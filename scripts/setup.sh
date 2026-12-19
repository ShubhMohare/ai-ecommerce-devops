#!/bin/bash

set -e

echo "Checking project environment..."

for tool in git docker curl
do
    if command -v "$tool" >/dev/null 2>&1
    then
        echo "$tool is installed."
    else
        echo "ERROR: $tool is not installed."
        exit 1
    fi
done

docker compose version
docker info >/dev/null

echo "Docker service is running."
echo "Environment setup completed successfully."
