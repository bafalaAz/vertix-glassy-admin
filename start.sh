#!/usr/bin/env bash
set -euo pipefail
PORT="${1:-4390}"
cd "$(dirname "$0")"
echo "Serving Vertix Glassy Admin & Checkout Studio at http://localhost:${PORT}"
exec python3 -m http.server "${PORT}" --bind 127.0.0.1
