#!/usr/bin/env bash
# ==============================================================================
# Palawan State University - ETEEAP Management System
# Docker & Docker-Compose One-Click Deployment Script for GCP VM
# ==============================================================================

set -e

if [ "$EUID" -ne 0 ]; then
  echo "Please run as root / with sudo: sudo bash setup-docker.sh"
  exit 1
fi

echo "[1/4] Installing Docker and Docker Compose plugin..."
apt-get update -y
apt-get install -y ca-certificates curl gnupg lsb-release

mkdir -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg --yes

echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null

apt-get update -y
apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

systemctl start docker
systemctl enable docker

# Allow non-root user to run docker
ACTUAL_USER=$(logname 2>/dev/null || echo $SUDO_USER)
if [ -n "$ACTUAL_USER" ] && [ "$ACTUAL_USER" != "root" ]; then
  usermod -aG docker "$ACTUAL_USER"
fi

echo "[2/4] Ensuring environment configuration..."
if [ ! -f .env ]; then
  cp .env.example .env
fi
if grep -q "CHANGE_ME" .env || ! grep -q "SESSION_SECRET=" .env; then
  AUTO_SEC=$(openssl rand -hex 32 2>/dev/null || date +%s%N | sha256sum | head -c 64)
  sed -i "s|CHANGE_ME_generate_with_openssl_rand_base64_32|$AUTO_SEC|g" .env
  if ! grep -q "SESSION_SECRET=" .env; then
    echo "SESSION_SECRET=\"$AUTO_SEC\"" >> .env
  fi
fi

echo "[3/4] Building and starting Docker container..."
docker compose up -d --build

echo "[4/4] Configuring UFW Firewall..."
if command -v ufw &> /dev/null; then
  ufw allow 80/tcp || true
  ufw allow 443/tcp || true
  ufw allow 3000/tcp || true
fi

EXTERNAL_IP=$(curl -s -4 ifconfig.me || curl -s icanhazip.com || echo "YOUR-VM-EXTERNAL-IP")

echo ""
echo "================================================================="
echo "   DOCKER DEPLOYMENT COMPLETE!                                   "
echo "================================================================="
echo "Access your app at: http://${EXTERNAL_IP}:3000"
echo ""
echo "Container Management:"
echo "   View logs:    docker compose logs -f"
echo "   Restart:      docker compose restart"
echo "   Stop:         docker compose down"
echo "================================================================="
