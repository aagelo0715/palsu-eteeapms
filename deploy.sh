#!/usr/bin/env bash
# ==============================================================================
# Palawan State University - ETEEAP Management System (PSU-ETEEAPMS)
# Automated Google Cloud VM Instance Deployment Script
# Supports: Ubuntu 22.04 LTS / 24.04 LTS (x86_64 / arm64)
# ==============================================================================

set -e

# ANSI Color formatting
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m' # No Color

echo -e "${CYAN}${BOLD}"
echo "================================================================="
echo "   PALSU ETEEAP MANAGEMENT SYSTEM - GOOGLE CLOUD VM DEPLOYER     "
echo "================================================================="
echo -e "${NC}"

# 1. Check Root Privileges
if [ "$EUID" -ne 0 ]; then
  echo -e "${RED}[ERROR] This script must be run with sudo privileges.${NC}"
  echo "Please run: sudo bash deploy.sh"
  exit 1
fi

APP_DIR=$(pwd)
APP_USER=$(logname 2>/dev/null || echo $SUDO_USER)
if [ -z "$APP_USER" ]; then
  APP_USER="root"
fi

echo -e "${BLUE}[1/8] Checking system resources & configuring swap memory...${NC}"
# Configure 2GB swap space to ensure builds succeed on free-tier micro/small instances
SWAP_EXISTS=$(swapon --show | wc -l)
if [ "$SWAP_EXISTS" -le 1 ]; then
  echo -e "${YELLOW}--> No swap detected. Creating 2GB swapfile for smooth Next.js compilation...${NC}"
  fallocate -l 2G /swapfile || dd if=/dev/zero of=/swapfile bs=1M count=2048
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
  echo -e "${GREEN}--> 2GB Swap successfully enabled.${NC}"
else
  echo -e "${GREEN}--> Swap space already active.${NC}"
fi

echo -e "${BLUE}[2/8] Updating package repositories and installing core utilities...${NC}"
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y curl wget git ufw nginx software-properties-common apt-transport-https ca-certificates build-essential

echo -e "${BLUE}[3/8] Installing Node.js 20 LTS and PM2 Process Manager...${NC}"
if ! command -v node &> /dev/null || [[ $(node -v) != v20* ]]; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  apt-get install -y nodejs
fi
echo -e "${GREEN}--> Node.js version: $(node -v)${NC}"
echo -e "${GREEN}--> NPM version: $(npm -v)${NC}"

# Install PM2 globally
npm install -g pm2

echo -e "${BLUE}[4/8] Configuring UFW Firewall for GCP Web Traffic...${NC}"
ufw --force enable
ufw allow 22/tcp comment 'SSH'
ufw allow 80/tcp comment 'HTTP Web'
ufw allow 443/tcp comment 'HTTPS Web'
ufw allow 3000/tcp comment 'Next.js App Direct'
echo -e "${GREEN}--> Firewall configured (Ports 22, 80, 443, 3000 allowed).${NC}"

echo -e "${BLUE}[5/8] Configuring Nginx Reverse Proxy...${NC}"
cat > /etc/nginx/sites-available/psu-eteeapms << 'EOF'
server {
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name _;

    client_max_body_size 50M;

    gzip on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css text/xml application/json application/javascript application/xml+rss application/atom+xml image/svg+xml;

    location /_next/static/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_cache_bypass $http_upgrade;
        expires 365d;
        access_log off;
    }

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
EOF

# Enable site
rm -f /etc/nginx/sites-enabled/default
ln -sf /etc/nginx/sites-available/psu-eteeapms /etc/nginx/sites-enabled/
nginx -t && systemctl restart nginx
systemctl enable nginx
echo -e "${GREEN}--> Nginx configured and running on Port 80.${NC}"

echo -e "${BLUE}[6/8] Installing project dependencies & Prisma ORM...${NC}"
cd "$APP_DIR"

# Ensure .env file exists
if [ ! -f .env ]; then
  echo -e "${YELLOW}--> No .env file found. Creating from .env.example...${NC}"
  cp .env.example .env
fi

# Ensure SESSION_SECRET is set to a secure random key if placeholder or missing
if grep -q "CHANGE_ME" .env || ! grep -q "SESSION_SECRET=" .env; then
  AUTO_SEC=$(openssl rand -hex 32 2>/dev/null || date +%s%N | sha256sum | head -c 64)
  sed -i "s|CHANGE_ME_generate_with_openssl_rand_base64_32|$AUTO_SEC|g" .env
  if ! grep -q "SESSION_SECRET=" .env; then
    echo "SESSION_SECRET=\"$AUTO_SEC\"" >> .env
  fi
  echo -e "${GREEN}--> Auto-generated secure SESSION_SECRET in .env${NC}"
fi

# Chown directory to actual user
chown -R "$APP_USER":"$APP_USER" "$APP_DIR"

# Run install as app user
sudo -u "$APP_USER" npm install

echo -e "${BLUE}[7/8] Generating Prisma client and compiling Next.js production build...${NC}"
sudo -u "$APP_USER" npx prisma generate
sudo -u "$APP_USER" npm run build

echo -e "${BLUE}[8/8] Starting Application with PM2 Daemon...${NC}"
# Stop any existing PM2 instances of this app
sudo -u "$APP_USER" pm2 delete psu-eteeapms 2>/dev/null || true

# Launch application via PM2
sudo -u "$APP_USER" pm2 start npm --name "psu-eteeapms" -- start
sudo -u "$APP_USER" pm2 save

# Setup PM2 systemd startup hook
pm2 startup systemd -u "$APP_USER" --hp "/home/$APP_USER" 2>/dev/null || true

# Fetch External IP
EXTERNAL_IP=$(curl -s -4 ifconfig.me || curl -s icanhazip.com || echo "YOUR-VM-EXTERNAL-IP")

echo -e "${GREEN}${BOLD}"
echo "================================================================="
echo "   DEPLOYMENT SUCCESSFUL! PSU-ETEEAPMS IS ONLINE!               "
echo "================================================================="
echo -e "${NC}"
echo -e "Access your application in the browser at:"
echo -e "   ${CYAN}${BOLD}http://${EXTERNAL_IP}${NC}"
echo -e "   ${CYAN}${BOLD}http://${EXTERNAL_IP}:3000${NC}"
echo ""
echo -e "Useful management commands:"
echo -e "   Check app status:   ${YELLOW}pm2 status${NC}"
echo -e "   View live logs:     ${YELLOW}pm2 logs psu-eteeapms${NC}"
echo -e "   Restart app:        ${YELLOW}pm2 restart psu-eteeapms${NC}"
echo -e "   Nginx status:       ${YELLOW}sudo systemctl status nginx${NC}"
echo ""
echo -e "${GREEN}Happy assessing and equivalence management!${NC}"
