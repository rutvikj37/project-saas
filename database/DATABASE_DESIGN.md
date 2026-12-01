# TechX ProjectHub — MySQL Database Design & ER Diagram

All 46 relational tables are managed via Sequelize migrations in `database/migrations/` using `utf8mb4`, UTC timestamps (`created_at`, `updated_at`, `deleted_at`), `DECIMAL(10, 2)` for INR currency values, foreign key constraints, and targeted indexes.

## Entity Relationship Diagram (Core Domains)

```mermaid
erDiagram
    users ||--o| student_profiles : has
    users ||--o| admin_profiles : has
    users ||--o{ user_roles : assigned
    roles ||--o{ user_roles : grants
    roles ||--o{ role_permissions : includes
    permissions ||--o{ role_permissions : mapped
    users ||--o{ refresh_tokens : holds

    categories ||--o{ projects : categorizes
    programming_languages ||--o{ projects : classifies
    projects ||--o{ project_technologies : uses
    projects ||--o{ project_images : displays
    projects ||--o{ project_videos : demos
    projects ||--o{ project_files : delivers
    projects ||--o{ project_packages : offers
    project_packages ||--o{ package_features : includes

    users ||--o| wishlist : owns
    wishlist ||--o{ wishlist_items : contains
    users ||--o| carts : owns
    carts ||--o{ cart_items : contains

    users ||--o{ orders : places
    coupons ||--o{ orders : discounts
    orders ||--o{ order_items : contains
    orders ||--o{ payments : settled_by
    orders ||--o| invoices : generates
    orders ||--o{ refund_requests : has

    users ||--o{ consultations : books
    consultation_slots ||--o{ consultations : reserves
    consultations ||--o{ consultation_assignments : assigned_to

    users ||--o{ support_tickets : raises
    support_tickets ||--o{ support_messages : thread
    support_tickets ||--o{ support_attachments : files

    users ||--o{ download_logs : audited
    users ||--o{ certificates : receives
    certificates ||--o{ certificate_verifications : verified_by
```

## Complete 46-Table Inventory
1. `users`
2. `student_profiles`
3. `admin_profiles`
4. `roles`
5. `permissions`
6. `role_permissions`
7. `user_roles`
8. `categories`
9. `programming_languages`
10. `projects`
11. `project_technologies`
12. `project_images`
13. `project_videos`
14. `project_files`
15. `project_packages`
16. `package_features`
17. `wishlist`
18. `wishlist_items`
19. `carts`
20. `cart_items`
21. `orders`
22. `order_items`
23. `payments`
24. `payment_webhook_events`
25. `invoices`
26. `refund_requests`
27. `consultations`
28. `consultation_slots`
29. `consultation_assignments`
30. `support_tickets`
31. `support_messages`
32. `support_attachments`
33. `download_logs`
34. `certificates`
35. `certificate_verifications`
36. `coupons`
37. `coupon_usages`
38. `testimonials`
39. `notifications`
40. `notification_templates`
41. `user_notification_preferences`
42. `audit_logs`
43. `website_pages`
44. `website_banners`
45. `settings`
46. `refresh_tokens`
