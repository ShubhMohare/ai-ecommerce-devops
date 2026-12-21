
#!/bin/bash
set -euo pipefail

cd "$(dirname "$0")/.."

echo "================================="
echo " AI E-Commerce Security Check"
echo "================================="

FAILED=0

FILES=(
    ".env"
    "backend/.env"
    "frontend/.env"
    "kubernetes/secret.yaml"
    "terraform/terraform.tfstate"
    "logging/elk/logs/backend.log"
    "logging/elk/logs/frontend.log"
)

for FILE in "${FILES[@]}"; do
    if git ls-files --error-unmatch "$FILE" >/dev/null 2>&1; then
        echo "[FAIL] $FILE is tracked by Git"
        FAILED=1
    elif git check-ignore -q "$FILE"; then
        echo "[PASS] $FILE is protected"
    else
        echo "[FAIL] $FILE is not ignored"
        FAILED=1
    fi
done

echo ""
echo "Checking Docker security..."

for DIR in backend frontend; do
    if grep -Fxq '.env' "$DIR/.dockerignore"; then
        echo "[PASS] $DIR excludes .env files"
    else
        echo "[FAIL] Check $DIR/.dockerignore"
        FAILED=1
    fi
done

echo "================================="

if [ "$FAILED" -eq 0 ]; then
    echo "All security checks passed."
else
    echo "Security issues detected."
    exit 1
fi
