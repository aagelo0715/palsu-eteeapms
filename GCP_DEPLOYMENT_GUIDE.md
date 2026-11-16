# PalSU ETEEAP Management System (PSU-ETEEAPMS)
## Complete Google Cloud Platform (GCP) Compute Engine Deployment Guide
### Using Google Cloud Free Trial ($300 Credits) & Always Free Tier

---

## 1. Overview & Architecture

The **PSU-ETEEAPMS** system is designed for high reliability, performance, and security. On a Google Cloud VM instance, the recommended production architecture consists of:

```
                  [ Internet / End Users ]
                             │
                             ▼ (Port 80 HTTP / Port 443 HTTPS)
            ┌────────────────────────────────────┐
            │       Google Cloud VPC Firewall    │
            └────────────────┬───────────────────┘
                             │
                             ▼
            ┌────────────────────────────────────┐
            │   Nginx Reverse Proxy & SSL Engine │
            │   • Static Asset Caching (365d)    │
            │   • Gzip Compression (Level 6)     │
            │   • Security Headers & WebSockets  │
            └────────────────┬───────────────────┘
                             │
                             ▼ (Internal Port 3000)
            ┌────────────────────────────────────┐
            │   Node.js Next.js 14 Web Server    │
            │   (Managed by PM2 Process Daemon)  │
            │   • Zero-downtime auto restart     │
            │   • Auto start on VM reboot        │
            └────────────────┬───────────────────┘
                             │
                             ▼
            ┌────────────────────────────────────┐
            │   Prisma ORM & PostgreSQL DB       │
            │   (Supabase / Cloud SQL / Local)   │
            └────────────────────────────────────┘
```

---

## 2. Google Cloud Free Credits Options

Google Cloud offers two generous ways to host this application at **zero cost**:

| Plan | Inclusions | Recommendation for PSU-ETEEAPMS |
| :--- | :--- | :--- |
| **Google Cloud Free Trial** | **$300 USD** in free credits for **90 days** | **Best for deployment and testing**: Launch an `e2-medium` (2 vCPUs, 4 GB RAM) or `e2-small` (2 vCPUs, 2 GB RAM) for blazing-fast builds and snappy performance. All costs deduct from the $300 credit. |
| **Google Cloud "Always Free" Tier** | 1 non-preemptible `e2-micro` VM per month indefinitely (in US regions: `us-central1`, `us-east1`, or `us-west1`) + 30 GB standard disk | **Best for long-term free hosting**: Deploy on `e2-micro` (2 vCPUs, 1 GB RAM). Our `deploy.sh` script automatically configures **2 GB swap space** so Next.js compiles smoothly without out-of-memory errors! |

---

## 3. Step-by-Step GCP VM Setup

### Step 3.1: Sign up & Create a Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/).
2. Sign in with your Google account and activate the **$300 Free Trial** (a valid credit/debit card is required for identity verification; you will not be billed after the trial unless you explicitly choose to upgrade).
3. In the top navigation bar, click the project selector dropdown $\rightarrow$ click **"New Project"**.
4. Set Project Name: `psu-eteeap-system` $\rightarrow$ click **"Create"**.

---

### Step 3.2: Enable the Compute Engine API
1. In the search bar at the top, type **"Compute Engine API"**.
2. Select **Compute Engine API** and click **"Enable"** (this takes about 30 seconds).

---

### Step 3.3: Create your VM Instance
1. Go to **Compute Engine** $\rightarrow$ **VM instances** in the left menu.
2. Click **"Create Instance"**.
3. Configure the following settings:
   - **Name**: `psu-eteeap-vm`
   - **Region & Zone**:
     - *If using $300 Free Trial credits*: Choose `asia-southeast1` (Singapore) for lowest latency in the Philippines.
     - *If targeting Always Free Tier*: Choose `us-central1` (Iowa), `us-east1` (South Carolina), or `us-west1` (Oregon).
   - **Machine Configuration**:
     - Series: **E2**
     - Machine type: 
       - Recommended for trial: **`e2-medium`** (2 vCPU, 4 GB memory) or **`e2-small`** (2 vCPU, 2 GB memory).
       - Always Free Tier: **`e2-micro`** (2 vCPU, 1 GB memory).
   - **Boot Disk**:
     - Click **"Change"**.
     - Operating system: **Ubuntu**
     - Version: **Ubuntu 22.04 LTS** or **Ubuntu 24.04 LTS** (x86/64)
     - Boot disk type: **Balanced persistent disk** (or **Standard persistent disk** for Always Free)
     - Size (GB): **25 GB** to **30 GB**
     - Click **"Select"**.
   - **Firewall** (CRITICAL):
     - Check: **"Allow HTTP traffic"**
     - Check: **"Allow HTTPS traffic"**
4. Click **"Create"**. Your VM will boot up in approximately 20–30 seconds. Note down the **External IP** displayed in the VM list.

---

### Step 3.4: Configure Firewall Rules (Port 3000 & Web Traffic)
To allow access to both port 80 (Nginx) and port 3000 (direct app testing):
1. In GCP search bar, type **"VPC network"** $\rightarrow$ select **"Firewall"**.
2. Click **"Create Firewall Rule"**:
   - **Name**: `allow-psu-eteeap-web`
   - **Network**: `default`
   - **Direction of traffic**: `Ingress`
   - **Action on match**: `Allow`
   - **Targets**: `All instances in the network`
   - **Source IPv4 ranges**: `0.0.0.0/0`
   - **Protocols and ports**:
     - Check **TCP**
     - Specify ports: `80, 443, 3000`
3. Click **"Create"**.

---

## 4. Packaging & Uploading the Project to the VM

### Step 4.1: Create the Clean Deployment Package (On your local machine)
Run the automated packaging script from PowerShell:
```powershell
powershell -ExecutionPolicy Bypass -File scripts\package-for-gcp.ps1
```
This generates:
- `psu-eteeapms-gcp-deploy.zip` (~5 to 10 MB, containing all application code, public assets, templates, Prisma schemas, and deployment scripts without `node_modules` or `.next`).

---

### Step 4.2: Upload to VM via Browser SSH
1. In the Google Cloud Console VM list, locate `psu-eteeap-vm` and click the **"SSH"** button.
2. A web-based terminal window will open connected to your VM.
3. In the top-right corner of the SSH terminal, click the **Gear icon (⚙️)** $\rightarrow$ select **"Upload file"**.
4. Select `psu-eteeapms-gcp-deploy.zip` from your computer.
5. Wait for the upload progress bar to reach 100%. The file will be placed in your home directory (e.g., `/home/username/psu-eteeapms-gcp-deploy.zip`).

---

## 5. Automated 1-Command Deployment

Once connected to your VM terminal, run:

```bash
# 1. Install unzip utility
sudo apt-get update && sudo apt-get install -y unzip

# 2. Extract application archive
mkdir -p psu-eteeapms
unzip psu-eteeapms-gcp-deploy.zip -d psu-eteeapms
cd psu-eteeapms

# 3. Run the automated deployment script
sudo bash deploy.sh
```

### What `deploy.sh` automatically performs:
1. Configures **2 GB swap memory** (prevents memory exhaustion on micro/small instances).
2. Installs **Node.js 20 LTS**, npm, build tools, UFW firewall, and Nginx.
3. Installs **PM2 Process Manager** globally.
4. Sets up Nginx reverse proxy on **Port 80** with gzip compression and static asset caching.
5. Runs `npm install` and generates Prisma database client.
6. Builds the production bundle (`npm run build`).
7. Starts the application under **PM2 daemon** with auto-healing and auto-restart on system reboot (`pm2 startup && pm2 save`).

---

## 6. Verifying the Deployment

Once `deploy.sh` prints the green success banner, open your web browser and visit:

```
http://<YOUR_VM_EXTERNAL_IP>
```
or
```
http://<YOUR_VM_EXTERNAL_IP>:3000
```

You will see the PalSU ETEEAP Management System portal live and fully functional!

---

## 7. Alternative: Docker Deployment

If you prefer running via Docker and Docker Compose:

```bash
cd psu-eteeapms
sudo bash setup-docker.sh
```
This automatically installs Docker Engine and starts the container with health check monitoring at `http://<YOUR_VM_EXTERNAL_IP>:3000`.

---

## 8. Setting up Free HTTPS / SSL (Let's Encrypt)

If you have a domain or subdomain (e.g. `eteeap.psu.palawan.edu.ph` or `yourdomain.com`):

1. In your DNS provider (e.g. Cloudflare, GoDaddy, Namecheap), add an **A Record**:
   - **Host**: `@` (or `eteeap`)
   - **Points to**: `<YOUR_VM_EXTERNAL_IP>`
2. In your GCP VM SSH terminal, run:
```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```
3. Enter your email and agree to the terms. Certbot will automatically issue a 90-day SSL certificate, configure Nginx to force HTTPS, and schedule automatic background renewal!

---

## 9. Day-to-Day Maintenance & Useful Commands

### Managing Application via PM2
```bash
# View process status and memory usage
pm2 status

# View live streaming application logs
pm2 logs psu-eteeapms

# Restart the application
pm2 restart psu-eteeapms

# Stop or start
pm2 stop psu-eteeapms
pm2 start psu-eteeapms
```

### Updating the Application Code
When you have code updates:
```bash
cd ~/psu-eteeapms
# Pull changes or upload new zip
npm install
npm run build
pm2 restart psu-eteeapms
```

### Checking System Resources
```bash
# Check memory and swap utilization
free -m

# Check disk space
df -h /
```

---

## 10. Cost Optimization Checklist (Keeping costs at $0)

- **Stop VM when not in use** (optional for test environments): In GCP Console, click "Stop". You are only billed a few cents/month for the persistent disk while stopped.
- **Set a Budget Alert**:
  1. Go to **Billing** $\rightarrow$ **Budgets & alerts**.
  2. Create an alert at **$1.00 USD** with email notifications so you never receive surprise charges once trial credits expire.
- **Static IP Reservation**: When VM is running, static IP is included. If you stop the VM, release the static IP or switch to ephemeral IP to avoid idle IP reservation fees.
