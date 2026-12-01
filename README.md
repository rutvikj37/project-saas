# TechX ProjectHub

**Parent Company:** TechXSolutions Academy  
**Tagline:** *Discover Projects. Buy Projects. Get Expert Guidance.*

TechX ProjectHub is a production-ready college software project marketplace built with **React.js (Vite + Tailwind CSS)**, **Node.js + Express.js**, and **MySQL 8 + Sequelize ORM**.

---

## Monorepo Structure

```
techx-projecthub/
├── frontend/          # React.js + Vite + Tailwind CSS + React Query + Recharts
├── backend/           # Node.js + Express.js + Sequelize + JWT + Razorpay + Multer
├── database/          # Sequelize config, migrations (46 tables), seeders, ER diagram
├── documentation/     # API docs, deployment guide, manual testing checklist
├── uploads/           # Private local storage adapter (never exposed statically)
└── package.json       # Root workspace runner scripts
```

---

## Local Development Setup (Simple Node.js + React + MySQL)

### 1. Prerequisites
- Node.js v20+
- MySQL 8.0+ (or MariaDB 10.6+)

### 2. Configure Environment
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```
Edit `backend/.env` and set your MySQL connection (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`) plus strong `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, and `DOWNLOAD_TOKEN_SECRET`.

### 3. Create MySQL Database
```sql
CREATE DATABASE techx_projecthub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 4. Install Dependencies, Migrate & Seed
```bash
npm run install:all
npm run migrate
npm run seed
```

### 5. Run Backend & Frontend
```bash
# Run both Express API (port 5005) and Vite React UI (port 5175)
npm run dev
```
Or run individually:
```bash
npm --prefix backend run dev
npm --prefix frontend run dev
```

### 6. Run Backend Tests
```bash
npm test
```

### 7. Build Frontend for Production
```bash
npm run build
npm run start
```

---

## Demo Accounts (Seeded)
- **Super Admin:** `admin@techxprojecthub.in` / `Admin@123456`
- **Technical Employee (Admin):** `tech.lead@techxprojecthub.in` / `Tech@123456`
- **Support Executive (Admin):** `support@techxprojecthub.in` / `Tech@123456`
- **Demo Student:** `aarav.patel@student.edu.in` / `Student@123456`

---

## External Integrations Configuration
- **Razorpay:** Set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` in `backend/.env` (and `VITE_RAZORPAY_KEY_ID` in `frontend/.env`).
- **SMTP Email:** Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` in `backend/.env`. When unconfigured, emails are cleanly logged to the server console.
- **AWS S3 (Production Storage):** Set `STORAGE_DRIVER=s3`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_S3_BUCKET` in `backend/.env`.
