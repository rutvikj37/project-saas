# TechX ProjectHub — Ubuntu VPS Deployment Guide (Simple Node.js + React + MySQL + Nginx)

This guide covers deploying **TechX ProjectHub** directly on Ubuntu using **Node.js**, **MySQL 8**, **React production build**, and **Nginx** with **HTTPS (Let's Encrypt)** — without Docker or PM2.

---

## 1. Server Setup & Prerequisites

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx mysql-server certbot python3-certbot-nginx curl git
```

Install Node.js 20 LTS:
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

---

## 2. MySQL 8 Configuration & Database Creation

```bash
sudo mysql
```
```sql
CREATE DATABASE techx_projecthub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'txph_user'@'localhost' IDENTIFIED BY 'STRONG_MYSQL_PASSWORD';
GRANT ALL PRIVILEGES ON techx_projecthub.* TO 'txph_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

---

## 3. Application Build & Environment

```bash
cd /var/www/techx-projecthub
npm run install:all

cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Update `backend/.env` for production:
```env
NODE_ENV=production
PORT=5005
APP_URL=https://projecthub.yourdomain.com
API_URL=https://api.projecthub.yourdomain.com
CORS_ORIGINS=https://projecthub.yourdomain.com
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=techx_projecthub
DB_USER=txph_user
DB_PASSWORD=STRONG_MYSQL_PASSWORD
COOKIE_SECURE=true
COOKIE_SAME_SITE=lax
```

Update `frontend/.env`:
```env
VITE_API_URL=https://api.projecthub.yourdomain.com/api
VITE_APP_NAME=TechX ProjectHub
VITE_RAZORPAY_KEY_ID=rzp_live_your_key_id
```

Run migrations, seeders, and build frontend:
```bash
npm run migrate
npm run seed
npm run build
```

---

## 4. Running Backend with systemd (Native Linux Service)

Create `/etc/systemd/system/techx-projecthub-api.service`:
```ini
[Unit]
Description=TechX ProjectHub Node.js API
After=network.target mysql.service

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/techx-projecthub/backend
ExecStart=/usr/bin/node src/server.js
Restart=on-failure
RestartSec=5
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl daemon-reload
sudo systemctl enable --now techx-projecthub-api
sudo systemctl status techx-projecthub-api
```

---

## 5. Nginx Configuration

Create `/etc/nginx/sites-available/techx-projecthub`:
```nginx
server {
    listen 80;
    server_name projecthub.yourdomain.com;

    root /var/www/techx-projecthub/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}

server {
    listen 80;
    server_name api.projecthub.yourdomain.com;

    client_max_body_size 110M;

    location / {
        proxy_pass http://127.0.0.1:5005;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable and obtain SSL certificates:
```bash
sudo ln -s /etc/nginx/sites-available/techx-projecthub /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d projecthub.yourdomain.com -d api.projecthub.yourdomain.com
```

---

## 6. MySQL Backups & Storage Security
- **Daily MySQL Backup Cron:**
  ```bash
  0 2 * * * mysqldump -u txph_user -p'STRONG_MYSQL_PASSWORD' techx_projecthub | gzip > /var/backups/txph_$(date +\%F).sql.gz
  ```
- **Private Uploads:** Never expose `/var/www/techx-projecthub/uploads` via Nginx static location blocks. All protected project downloads go through `/api/downloads/stream/:token` or private AWS S3 presigned URLs.
- **Logs:** Written to `backend/logs/combined.log` and `backend/logs/error.log`.
