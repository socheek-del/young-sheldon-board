#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
command -v node >/dev/null || { echo "node required"; exit 1; }
node -e "JSON.parse(require('fs').readFileSync('feature_list.json'))" && echo "✓ feature_list.json"
node --test tests/*.test.js && echo "✓ tests pass"
