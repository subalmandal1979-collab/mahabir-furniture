-- ============================================================================
-- Mahabir Furniture — Realistic Luxury Catalog Seed Data
-- ============================================================================

INSERT INTO public.categories (name, slug, eyebrow, description, image_url, sort_order) VALUES
  ('Seating', 'seating', 'Living & Lounge', 'Hand-upholstered sofas, architectural armchairs, and sculptural lounge seating crafted in kiln-dried walnut.', 'assets/images/cat-seating.jpg', 1),
  ('Dining & Tables', 'dining-tables', 'Gather & Dine', 'Monumental solid timber dining tables, travertine coffee tables, and tailored dining chairs.', 'assets/images/cat-dining.jpg', 2),
  ('Bedroom Suites', 'bedroom', 'Private Sanctuary', 'Low-profile timber beds, linen-upholstered headboards, and monolithic bedside plinths.', 'assets/images/cat-bedroom.jpg', 3),
  ('Storage & Credenzas', 'storage', 'Architectural Casegoods', 'Fluted walnut sideboards, vitrines, and media consoles with brushed brass hardware.', 'assets/images/cat-storage.jpg', 4),
  ('Study & Atelier', 'study', 'Executive Craft', 'Writing desks, library shelving, and saddle-leather seating built for quiet focus.', 'assets/images/cat-study.jpg', 5),
  ('Lighting & Accents', 'lighting', 'Sculptural Objects', 'Spanish alabaster lamps, cast-brass sconces, and stone plinths that complete a room.', 'assets/images/cat-lighting.jpg', 6)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  eyebrow = EXCLUDED.eyebrow,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  sort_order = EXCLUDED.sort_order;

INSERT INTO public.homepage_banners (slot, eyebrow, title, subtitle, cta_label, cta_href, image_url) VALUES
  ('hero', 'Autumn / Winter Atelier Collection', 'Architecture for Quiet Living.', 'Heirloom silhouettes carved from kiln-dried American walnut, honed Roman travertine, and unbleached Belgian linen.', 'Explore Collection', 'shop.html', 'assets/images/hero-living.jpg'),
  ('collection_primary', 'Signature Series', 'The Varanasi Walnut Collection', 'Deeply grained solid timber paired with bouclé wool and hand-rubbed natural oil finishes.', 'View Series', 'category.html?slug=seating', 'assets/images/prod-sofa-detail.jpg'),
  ('collection_secondary_1', 'Gather & Dine', 'Solid Walnut & Cane Dining', 'Monumental dining tables proportioned for unhurried architectural hospitality.', 'Explore Dining', 'category.html?slug=dining-tables', 'assets/images/cat-dining.jpg'),
  ('collection_secondary_2', 'Private Sanctuary', 'The Linen & Timber Suite', 'Restrained bedroom proportions designed for calm morning light.', 'Explore Bedroom', 'category.html?slug=bedroom', 'assets/images/cat-bedroom.jpg')
ON CONFLICT (slot) DO UPDATE SET
  eyebrow = EXCLUDED.eyebrow,
  title = EXCLUDED.title,
  subtitle = EXCLUDED.subtitle,
  cta_label = EXCLUDED.cta_label,
  cta_href = EXCLUDED.cta_href,
  image_url = EXCLUDED.image_url;

INSERT INTO public.products (
  sku, name, slug, category_id, category_slug, room, collection_name, price,
  short_description, description, dimensions, materials, lead_time,
  stock_status, stock_quantity, is_bestseller, is_featured, variants, images
) VALUES
  (
    'MF-SOF-01',
    'Aurelia Curved Bouclé Sofa',
    'aurelia-curved-boucle-sofa',
    (SELECT id FROM public.categories WHERE slug = 'seating'),
    'seating',
    'Living Room',
    'The Varanasi Series',
    245000,
    'Three-seater architectural sofa in Belgian ivory bouclé over a solid walnut plinth.',
    'Hand-built over a mortised American walnut chassis, the Aurelia Sofa pairs a sweeping backrest curve with high-resilience down-wrapped cushions upholstered in unbleached Belgian bouclé.',
    'W 240 × D 98 × H 76 cm · Seat H 42 cm',
    'Kiln-dried American Walnut, Belgian Bouclé Wool, Aged Brass Collars',
    'In Showroom — 7 Day White-Glove Delivery',
    'in_stock', 4, TRUE, TRUE,
    '[{"name":"Warm Ivory Bouclé","hex":"#EDE8DD"},{"name":"Oatmeal Linen","hex":"#D6CBB8"},{"name":"Espresso Velvet","hex":"#48362B"}]'::jsonb,
    '["assets/images/hero-living.jpg","assets/images/prod-sofa-detail.jpg","assets/images/cat-seating.jpg"]'::jsonb
  ),
  (
    'MF-CHR-02',
    'Surya Walnut Lounge Chair',
    'surya-walnut-lounge-chair',
    (SELECT id FROM public.categories WHERE slug = 'seating'),
    'seating',
    'Living Room',
    'Signature Atelier',
    92000,
    'Sculpted solid walnut lounge chair with ivory bouclé cushioning and brass ferrules.',
    'Balanced at a relaxed 104-degree recline, the Surya Lounge Chair showcases hand-shaped walnut armrests and deeply textured bouclé upholstery.',
    'W 76 × D 84 × H 74 cm · Seat H 40 cm',
    'Solid American Walnut, Belgian Bouclé Wool, Brushed Brass',
    'In Showroom — Immediate Dispatch',
    'in_stock', 6, TRUE, TRUE,
    '[{"name":"Ivory Bouclé & Walnut","hex":"#EDE8DD"},{"name":"Cognac Saddle & Walnut","hex":"#8C4E2C"},{"name":"Charcoal Wool & Smoked Oak","hex":"#2B2927"}]'::jsonb,
    '["assets/images/cat-seating.jpg","assets/images/prod-sofa-detail.jpg"]'::jsonb
  ),
  (
    'MF-DIN-03',
    'Kashi Architectural Dining Table',
    'kashi-architectural-dining-table',
    (SELECT id FROM public.categories WHERE slug = 'dining-tables'),
    'dining-tables',
    'Dining Room',
    'The Varanasi Series',
    218000,
    'Eight-seater solid walnut dining table with chamfered edges and twin trestle legs.',
    'Milled from book-matched planks of sustainably harvested walnut, the Kashi Table features a knife-edge chamfer profile that lightens its monumental presence.',
    'L 260 × W 105 × H 75 cm',
    'Solid Book-Matched Walnut, Hand-Rubbed Tung Oil Finish',
    'Made to Order — 4 to 6 Weeks',
    'made_to_order', 2, TRUE, TRUE,
    '[{"name":"Natural Walnut","hex":"#5B3A29"},{"name":"Smoked Walnut","hex":"#38251B"}]'::jsonb,
    '["assets/images/cat-dining.jpg","assets/images/cat-storage.jpg"]'::jsonb
  ),
  (
    'MF-BED-05',
    'Veda Low-Profile Platform Bed',
    'veda-platform-bed',
    (SELECT id FROM public.categories WHERE slug = 'bedroom'),
    'bedroom',
    'Bedroom',
    'The Linen & Timber Suite',
    196000,
    'King-size solid walnut platform bed with floating Belgian linen headboard.',
    'Designed to ground the bedroom in calm horizontal proportions, the Veda Bed incorporates concealed Japanese joinery and removable linen slipcovers.',
    'W 208 × L 224 × H 98 cm (King)',
    'Solid Walnut, Unbleached Belgian Linen, Solid Beech Slats',
    'In Showroom — 7 Day Delivery',
    'in_stock', 3, TRUE, TRUE,
    '[{"name":"Natural Linen & Walnut","hex":"#E8E1D3"},{"name":"Warm Sand & Walnut","hex":"#CBBFA8"}]'::jsonb,
    '["assets/images/cat-bedroom.jpg","assets/images/hero-living.jpg"]'::jsonb
  ),
  (
    'MF-STR-06',
    'Meera Fluted Walnut Credenza',
    'meera-fluted-walnut-credenza',
    (SELECT id FROM public.categories WHERE slug = 'storage'),
    'storage',
    'Dining Room',
    'Signature Atelier',
    168000,
    'Four-door fluted walnut sideboard topped with honed travertine and brass pulls.',
    'Each vertical flute is precision-carved from solid walnut stock, concealing soft-close linen drawers, adjustable shelving, and discreet cable routing.',
    'W 200 × D 48 × H 78 cm',
    'Fluted Solid Walnut, Roman Travertine Top, Brushed Brass',
    'In Showroom — Immediate Dispatch',
    'in_stock', 3, TRUE, FALSE,
    '[{"name":"Classic Walnut & Brass","hex":"#5B3A29"},{"name":"Dark Umber & Bronze","hex":"#332219"}]'::jsonb,
    '["assets/images/cat-storage.jpg","assets/images/cat-dining.jpg"]'::jsonb
  ),
  (
    'MF-STD-07',
    'Atelier Architect Writing Desk',
    'atelier-architect-writing-desk',
    (SELECT id FROM public.categories WHERE slug = 'study'),
    'study',
    'Study',
    'Executive Craft',
    138000,
    'Minimalist executive desk in solid walnut with inlaid saddle leather blotter and brass detailing.',
    'Proportioned for quiet architectural studios and private libraries, featuring two dovetailed stationery drawers and concealed brass cable management.',
    'W 165 × D 78 × H 75 cm',
    'Solid American Walnut, Inlaid Saddle Leather, Brushed Brass',
    'Made to Order — 3 to 4 Weeks',
    'made_to_order', 2, FALSE, TRUE,
    '[{"name":"Walnut & Cognac Blotter","hex":"#7B4B2D"},{"name":"Walnut & Charcoal Blotter","hex":"#2D2A28"}]'::jsonb,
    '["assets/images/cat-study.jpg","assets/images/craftsmanship-atelier.jpg"]'::jsonb
  ),
  (
    'MF-LGT-08',
    'Alabaster & Brass Pillar Lamp',
    'alabaster-brass-pillar-lamp',
    (SELECT id FROM public.categories WHERE slug = 'lighting'),
    'lighting',
    'Living Room',
    'Sculptural Objects',
    38500,
    'Turned Spanish alabaster diffuser resting on a hand-patinated brushed brass column.',
    'Carved from translucent Spanish alabaster so every lamp reveals unique natural veining when illuminated with warm 2700K architectural light.',
    'Ø 26 × H 52 cm',
    'Spanish Alabaster, Hand-Patinated Solid Brass',
    'In Showroom — Ready to Ship',
    'in_stock', 9, TRUE, FALSE,
    '[{"name":"Aged Brass & Ivory Alabaster","hex":"#B69A68"},{"name":"Bronzed Brass & Amber Alabaster","hex":"#7C623B"}]'::jsonb,
    '["assets/images/cat-lighting.jpg","assets/images/cat-storage.jpg"]'::jsonb
  )
ON CONFLICT (slug) DO NOTHING;
