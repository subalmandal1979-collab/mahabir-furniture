# Mahabir Furniture — Luxury Editorial Showroom

A production-ready furniture showroom website crafted in **HTML5**, **CSS3**, **Vanilla JavaScript (ES Modules)**, and **Supabase** (PostgreSQL, Auth, Storage, and Row Level Security).

## Design System
- **Warm Ivory**: `#F7F4EE` (primary canvas)
- **Walnut Brown**: `#5B3A29` (primary accent & actions)
- **Charcoal**: `#242424` (editorial typography & contrast bands)
- **Muted Gold**: `#B69A68` (hairline accents & labels)
- **Typography**: `Playfair Display` (editorial serif headings) + `Manrope` (UI & body)

## Pages
1. `index.html` — Editorial Homepage (Hero, Featured Collections, Shop by Category, Bestsellers, Shop by Room, Craftsmanship Story, Testimonials, Showroom Visit)
2. `shop.html` — Shop All (Search, Category, Room, Price Range, Availability, Sort)
3. `category.html` — Category Showcase & Switcher
4. `product.html` — Product Details (Gallery + Lightbox, Colour Variants, Dimensions & Materials, Stock, Wishlist, Cart, WhatsApp Enquiry, Request a Quotation)
5. `wishlist.html` — Saved Wishlist
6. `cart.html` — Selection & Formal Quotation Request
7. `about.html` — Heritage & Material Provenance
8. `contact.html` — Flagship Showroom & Private Appointment Booking
9. `admin.html` — Admin Dashboard (Products CRUD + Multi-Image Upload, Categories CRUD, Homepage Banners, Customer Enquiries)

## Supabase Setup
1. Create a Supabase project and open the **SQL Editor**.
2. Run [`supabase/schema.sql`](supabase/schema.sql).
3. Run [`supabase/rls.sql`](supabase/rls.sql) to enforce Row Level Security and create the `product-images` Storage bucket.
4. Run [`supabase/seed.sql`](supabase/seed.sql) to load the curated furniture catalog.
5. Create an admin user in **Authentication → Users**, then grant them admin access:
   ```sql
   INSERT INTO public.admin_users (user_id, email, full_name)
   VALUES ('<AUTH_USER_UUID>', 'curator@mahabirfurniture.com', 'Senior Curator');
   ```
6. Configure your **public** `SUPABASE_URL` and `SUPABASE_ANON_KEY` via `window.__MAHABIR_CONFIG__`, [`assets/js/config.js`](assets/js/config.js), or directly inside the **Connect Supabase** modal on `admin.html`. Never expose a `service_role` key in frontend code.

> **Local Showcase Mode**: If Supabase credentials are not yet configured, the storefront and admin preview automatically operate with realistic sample furniture data and `localStorage` persistence.

## Local Development
Because the site uses ES modules (`<script type="module">`), serve it over HTTP rather than `file://`:
```bash
npx serve .
```
