#!/usr/bin/env bash
set -euo pipefail

APP_DIR="$(cd "$(dirname "$0")" && pwd)"
DESKTOP_DIR="${HOME}/.local/share/applications"
BIN_DIR="${HOME}/.local/bin"
mkdir -p "${DESKTOP_DIR}" "${BIN_DIR}"

cat > "${BIN_DIR}/vertix-admin" <<EOF
#!/usr/bin/env bash
set -euo pipefail
PORT=4390
if ! python3 -c "import socket; s=socket.socket(); s.settimeout(0.2); exit(0 if s.connect_ex(('127.0.0.1', \$PORT))==0 else 1)"; then
  nohup python3 -m http.server "\$PORT" --bind 127.0.0.1 --directory "${APP_DIR}" >/dev/null 2>&1 &
  sleep 0.5
fi
URL="http://127.0.0.1:\${PORT}/"
for browser in google-chrome chromium chromium-browser microsoft-edge brave-browser; do
  if command -v "\$browser" >/dev/null 2>&1; then
    exec "\$browser" --app="\$URL" --class=VertixAdmin
  fi
done
exec xdg-open "\$URL"
EOF
chmod +x "${BIN_DIR}/vertix-admin"

cat > "${DESKTOP_DIR}/vertix-admin.desktop" <<EOF
[Desktop Entry]
Version=1.0
Type=Application
Name=Vertix Admin
Comment=Frosted-glass Commerce Admin Dashboard & Checkout v2 Studio
Exec=${BIN_DIR}/vertix-admin
Icon=${APP_DIR}/assets/icons/icon-512.png
Terminal=false
Categories=Office;Finance;Utility;
StartupWMClass=VertixAdmin
EOF

echo "Installed Vertix Admin Linux desktop launcher at ${DESKTOP_DIR}/vertix-admin.desktop"
echo "You can now launch 'Vertix Admin' from your Ubuntu Applications menu!"
