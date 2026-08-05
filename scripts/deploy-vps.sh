#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/var/www/pscare"
REPO_URL="https://github.com/kedsadasaeng-arch/pscare.git"
APP_URL="${APP_URL:-http://61.19.69.203/pscare}"
BASE_PATH="${BASE_PATH:-/pscare}"
NODE_MAJOR="${NODE_MAJOR:-20}"

echo "==> Installing system packages"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y curl git nginx build-essential

if ! command -v node >/dev/null 2>&1 || [[ "$(node -v | cut -d. -f1 | tr -d v)" -lt "$NODE_MAJOR" ]]; then
  echo "==> Installing Node.js ${NODE_MAJOR}.x"
  curl -fsSL "https://deb.nodesource.com/setup_${NODE_MAJOR}.x" | bash -
  apt-get install -y nodejs
fi

if ! command -v pm2 >/dev/null 2>&1; then
  echo "==> Installing PM2"
  npm install -g pm2
fi

echo "==> Preparing app directory: ${APP_DIR}"
mkdir -p "${APP_DIR}"

if [[ ! -d "${APP_DIR}/.git" ]]; then
  git clone "${REPO_URL}" "${APP_DIR}"
else
  cd "${APP_DIR}"
  git pull origin main
fi

cd "${APP_DIR}"

if [[ ! -f ".env.local" ]]; then
  cp .env.example .env.local
  sed -i "s|NEXT_PUBLIC_APP_URL=.*|NEXT_PUBLIC_APP_URL=${APP_URL}|" .env.local
  sed -i "s|NEXT_PUBLIC_BASE_PATH=.*|NEXT_PUBLIC_BASE_PATH=${BASE_PATH}|" .env.local || echo "NEXT_PUBLIC_BASE_PATH=${BASE_PATH}" >> .env.local
  sed -i "s|FACEBOOK_REDIRECT_URI=.*|FACEBOOK_REDIRECT_URI=${APP_URL}/api/facebook/callback|" .env.local
  echo ""
  echo "!!! สร้างไฟล์ .env.local แล้ว แต่ยังไม่ได้ใส่ Supabase/Facebook keys"
  echo "!!! แก้ไข: nano ${APP_DIR}/.env.local"
  echo "!!! แล้วรันสคริปต์นี้อีกครั้ง"
  exit 1
fi

if ! grep -q "NEXT_PUBLIC_SUPABASE_URL=." .env.local || ! grep -q "NEXT_PUBLIC_SUPABASE_ANON_KEY=." .env.local; then
  echo "!!! ยังไม่ได้ใส่ค่า Supabase ใน ${APP_DIR}/.env.local"
  echo "!!! แก้ไข: nano ${APP_DIR}/.env.local"
  exit 1
fi

echo "==> Installing dependencies"
npm ci

echo "==> Building app"
npm run build

echo "==> Starting with PM2"
pm2 delete pscare 2>/dev/null || true
pm2 start ecosystem.config.js
pm2 save
pm2 startup systemd -u root --hp /root >/dev/null 2>&1 || true

echo "==> Configuring Nginx"
cp deploy/nginx.pscare.conf /etc/nginx/sites-available/pscare
ln -sf /etc/nginx/sites-available/pscare /etc/nginx/sites-enabled/pscare
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl enable nginx
systemctl restart nginx

CRON_SECRET="$(grep '^CRON_SECRET=' .env.local | cut -d= -f2-)"
if [[ -n "${CRON_SECRET}" ]]; then
  echo "==> Installing cron jobs"
  CRON_FILE="/etc/cron.d/pscare"
  cat > "${CRON_FILE}" <<EOF
* * * * * root curl -fsS -H "x-cron-secret: ${CRON_SECRET}" http://127.0.0.1:3000${BASE_PATH}/api/scheduler >/dev/null 2>&1
* * * * * root curl -fsS -H "x-cron-secret: ${CRON_SECRET}" http://127.0.0.1:3000${BASE_PATH}/api/queue >/dev/null 2>&1
EOF
  chmod 644 "${CRON_FILE}"
fi

echo ""
echo "Deploy complete: ${APP_URL}"
echo "PM2 status:"
pm2 status
