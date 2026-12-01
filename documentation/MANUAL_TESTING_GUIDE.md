# TechX ProjectHub — Manual Verification Guide

## 1. Public Marketplace
1. Visit `/` — Verify Hero search bar, 17 programming languages, Featured, Trending, Mini, Major, Final Year, Recently Added sections, 3 Pricing Packages overview, Demo Videos, Testimonials, FAQ, and Footer.
2. Visit `/projects` — Test keyword search, language filter, category filter, difficulty filter, technology filter, and price sort.
3. Visit `/projects/crm-system-react-node` — Verify image gallery, demo video, abstract, problem statement, objectives, modules, architecture/ER diagram previews, 3 DB-configured package cards, and Compare Packages modal.

## 2. Authentication & RBAC
1. Register a new student account on `/register` with college & course details.
2. Sign in with seeded demo student (`aarav.patel@student.edu.in` / `Student@123456`).
3. Verify `/admin` redirects student back to `/student` (RBAC protection).
4. Sign in as Super Admin (`admin@techxprojecthub.in` / `Admin@123456`) and verify access to `/admin`.

## 3. Purchase & Secure Downloads
1. Click **Buy Now** on a project package -> verify GST calculation and coupon application (`GUJARAT10`).
2. In Student Portal -> `/student/downloads`, test individual file download and **Download All as ZIP** on the seeded purchase (`Enterprise CRM System`).
3. Verify `/student/orders` lets you download the GST Invoice PDF (`TXPH-INV-2026-0001.pdf`).

## 4. Consultations, Support & Certificates
1. Book a consultation on `/consultations/book` using an available slot -> verify booked count increments and double-booking the same slot is rejected.
2. In Student Portal -> `/student/support`, create a ticket with attachment and verify Admin sees it under `/admin/support`.
3. Visit `/verify-certificate/TXPH-CERT-2026-0001` -> verify public certificate lookup displays valid status and company-issued disclaimer.
