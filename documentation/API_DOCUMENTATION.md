# TechX ProjectHub — REST API Reference

Base URL: `http://localhost:5005/api`

All responses follow a consistent JSON structure:
```json
{
  "success": true,
  "message": "...",
  "data": {}
}
```

## Public Endpoints
- `GET /api/health` — API health check
- `GET /api/public/projects` — Paginated project listing (`search`, `language`, `category`, `difficulty`, `projectType`, `technology`, `minPrice`, `maxPrice`, `sort`, `page`, `limit`)
- `GET /api/public/projects/:slug` — Full project details & configurable package tiers
- `GET /api/public/featured-projects` — Featured projects
- `GET /api/public/categories` — Categories with published project counts
- `GET /api/public/languages` — All 17 programming languages with counts
- `GET /api/public/testimonials` — Student testimonials
- `GET /api/public/faqs` — Searchable FAQs
- `GET /api/public/pages/:slug` — CMS & Legal pages (`about-us`, `terms`, `privacy`, `refund-policy`, `license-policy`, `certificate-policy`)
- `GET /api/public/consultations/slots` — Available consultation slots
- `POST /api/public/consultations` — Book consultation
- `POST /api/public/contact` — Submit contact inquiry
- `GET /api/public/certificates/verify/:certificateCode` — Public certificate verification

## Authentication Endpoints
- `POST /api/auth/register` — Student registration
- `POST /api/auth/login` — Login (returns JWT access token + HttpOnly refresh cookie)
- `POST /api/auth/refresh` — Rotate refresh token
- `POST /api/auth/logout` — Revoke refresh token
- `POST /api/auth/forgot-password` — Request password reset
- `POST /api/auth/reset-password` — Complete password reset
- `POST /api/auth/verify-email` — Verify email address
- `GET /api/auth/me` — Authenticated user context & RBAC permissions

## Student Endpoints (`Authorization: Bearer <token>`)
- `GET /api/student/dashboard`
- `GET /api/student/purchases` & `GET /api/student/purchases/:id`
- `GET /api/student/downloads`
- `POST /api/student/downloads/:fileId` & `POST /api/student/downloads/bundle/:orderItemId`
- `GET /api/downloads/stream/:token` — Short-lived HMAC signed stream
- `GET /api/student/orders`, `GET /api/student/orders/:id`, `GET /api/student/orders/:id/invoice`, `POST /api/student/orders/:id/refund`
- `GET /api/student/payments`
- `GET /api/student/consultations`, `POST /api/student/consultations`, `PUT /api/student/consultations/:id/reschedule`, `PUT /api/student/consultations/:id/cancel`, `POST /api/student/consultations/:id/feedback`
- `GET /api/student/support`, `POST /api/student/support`, `POST /api/student/support/:id/messages`
- `GET /api/student/certificates`, `GET /api/student/certificates/:id/pdf`
- `GET /api/student/wishlist`, `POST /api/student/wishlist`
- `GET /api/student/cart`, `POST /api/student/cart`, `DELETE /api/student/cart/:itemId`
- `GET /api/student/profile`, `PUT /api/student/profile`

## Payment Endpoints
- `POST /api/payments/create-order` — Create pending order + GST breakdown + Razorpay order
- `POST /api/payments/verify` — Verify Razorpay HMAC signature & unlock project entitlements
- `POST /api/payments/webhook` — Idempotent Razorpay webhook listener

## Admin Endpoints (`Authorization: Bearer <token>`, RBAC permission enforced)
- `GET /api/admin/dashboard`
- `GET/POST/PUT/PATCH/DELETE /api/admin/projects*` & `POST /api/admin/projects/:id/files`
- `POST/PUT/DELETE /api/admin/categories*` & `/api/admin/languages*`
- `GET/PATCH /api/admin/students*`
- `GET /api/admin/orders`, `/api/admin/payments`, `GET/PUT /api/admin/refunds*`
- `GET/PUT /api/admin/consultations*` & `GET/POST/DELETE /api/admin/consultation-slots*`
- `GET/PUT /api/admin/support*`
- `GET/POST/PATCH /api/admin/certificates*`
- `GET/POST /api/admin/team`
- `GET/POST/PUT /api/admin/coupons*`, `/api/admin/testimonials*`, `/api/admin/cms*`
- `GET /api/admin/reports`, `GET/PUT /api/admin/settings`
