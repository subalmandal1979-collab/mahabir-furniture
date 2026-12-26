/* ==========================================================================
   Mahabir Furniture — Bilingual Support (English / বাংলা)
   ========================================================================== */

const LANG_STORAGE_KEY = 'mahabir_lang_v1';

const DICT = {
  en: {
    nav_shop_all: 'Catalog',
    nav_almirah: 'Almirah',
    nav_beds: 'Beds',
    nav_mandir: 'Mandir',
    nav_sofa: 'Sofas',
    nav_categories: 'Categories',
    nav_about: 'About Us',
    nav_showroom: 'Showroom',
    nav_home: 'Home',
    nav_search: 'Search',
    nav_wishlist: 'Wishlist',
    nav_cart: 'Shopping Cart',
    nav_admin: 'Admin Portal',
    nav_menu: 'Menu',
    nav_close: 'Close',
    nav_explore: 'Explore',
    nav_brand_sub: 'Steel Furniture Supplier',
    search_placeholder: 'Search almirah, steel/iron bed, wardrobe, mandir, alna, sofa, mattress...',

    hero_eyebrow: 'Baguihati Showroom · 0% Interest EMI',
    hero_title: 'Built for Generations. Priced for Every Home.',
    hero_subtitle: 'Heavy-gauge CRCA steel almirahs, steel & box beds, sofas, mandirs & dining sets — crafted for Kolkata homes.',
    hero_explore: 'Shop All Furniture',
    visit_showroom: 'Visit Showroom',
    get_directions: 'Get Directions',
    get_directions_maps: 'Get Directions on Google Maps',
    browse_catalog: 'Browse Catalog',
    whatsapp_msg: 'Message on WhatsApp',
    map_eyebrow: 'Showroom Location',
    map_title: 'Find Mahabir Furniture on Google Maps',
    open_google_maps: 'Open in Google Maps',
    store_location: 'Store Location',
    direct_contact: 'Direct Contact',
    col_almirah_title: 'Almirah, Wardrobe & Chester',
    col_beds_title: 'Steel, Iron, Box Beds & Mattresses',
    col_living_title: 'Mandir, Sofa, Dining & Daily Utility',
    view_all: 'View all',

    mq_emi: '0% Interest & Down Payment EMI',
    mq_delivery: 'Doorstep Delivery Across Baguihati & Kolkata',
    mq_steel: '18 & 20-Gauge Heavy CRCA Steel',
    mq_warranty: '1-Year Hardware Warranty',
    mq_termite: 'Termite-Proof Steel & Fibre Range',

    cat_best_seller: 'Best Seller',
    'cat_almirah-wardrobe': 'Almirah, Wardrobe & Chester',
    'cat_beds-mattresses': 'Steel, Iron & Box Beds',
    'cat_sofa-seating': 'Sofa & Sofa Cum Bed',
    'cat_dining-chairs': 'Dining Set & Fibre Chairs',
    'cat_mandir-pooja': 'Mandir & Pooja Units',
    'cat_alna-shoerack': 'Alna & Fibre Shoe Rack',

    craft_eyebrow: 'Why Mahabir Steel',
    craft_title: 'Heavy-Gauge CRCA Steel. Zero Termite Risk.',
    craft_lead: 'Every Mahabir almirah, box bed, office desk, and utility cabinet is built from thick CRCA steel sheet with multi-stage anti-rust powder coating—engineered for decades of daily Indian home and office use.',
    craft_p1_t: '18 & 20-Gauge Heavy Steel Sheet',
    craft_p1_d: 'Rigid welded framing and heavy-duty sheet thickness that prevents bending, warping, and termite damage.',
    craft_p2_t: 'Oven-Baked Anti-Rust Powder Coating',
    craft_p2_d: 'Scratch-resistant ivory, teak-finish, maroon, and charcoal coatings built for humid Kolkata weather.',
    craft_p3_t: '0% Interest & Down Payment EMI',
    craft_p3_d: 'Easy zero-interest EMI facility on purchase across almirahs, steel beds, sofa-cum-beds, and dining sets.',

    sec_collections_eyebrow: 'Showroom Showcase',
    sec_collections_title: 'Curated Furniture Categories',
    sec_collections_cta: 'Explore All Pieces',
    sec_categories_eyebrow: 'Browse by Department',
    sec_categories_title: 'Shop by Category',
    sec_bestsellers_eyebrow: 'Most Popular',
    sec_bestsellers_title: 'Our Best Sellers',
    sec_bestsellers_cta: 'View all',
    sec_rooms_eyebrow: 'Shop by Room',
    sec_rooms_title: 'Furnish Every Room with Heavy-Gauge Steel',
    sec_testimonials_eyebrow: 'Patrons & Families',
    sec_testimonials_title: 'Trusted Across Baguihati & Kolkata',
    discover_heritage: 'Discover Our Craftsmanship',

    card_popular: 'Popular',
    card_sale: 'Sale',
    card_off: 'OFF',
    card_add_selection: 'Add to Selection',
    card_reserved: 'Reserved',
    stock_in_stock: 'In Showroom',
    stock_low_stock: 'Limited Pieces',
    stock_made_to_order: 'Made to Order',
    stock_out_of_stock: 'Currently Reserved',
    stock_available: 'Available',

    footer_collections: 'Collections',
    footer_services: 'Showroom & Services',
    footer_craft: 'Our Craftsmanship',
    footer_visit: 'Visit Baguihati Showroom',
    footer_wishlist: 'Saved Wishlist',
    footer_cart: 'Selection & Quotation',
    footer_admin: 'Admin Dashboard',
    footer_rights: 'All rights reserved.',
    footer_developed_by: 'Developed by',
    footer_prop_label: 'Prop',
    footer_emi: '0% Interest & Down Payment with EMI Facility on Purchase',
    footer_desc: "All Types of Steel Furniture Supplier. 0% Interest & Down Payment with EMI Facility on Purchase. Showroom: Baguihati, Jagatpur Roy's Market, Kol - 59.",
    footer_hours: 'Monday – Sunday · 10:00 AM – 9:00 PM',
    footer_address: "Baguihati, Jagatpur Roy's Market, Kol - 59",
    footer_emergency: 'Emergency',

    cart_banner_eyebrow: 'Showroom Selection',
    cart_banner_title: 'Your Selection',
    cart_banner_lead: 'Review finishes and quantities, print your estimate, or send your selection directly to our Baguihati showroom.',
    cart_empty_title: 'Your Selection Is Empty',
    cart_empty_desc: 'Browse steel almirahs, beds, wardrobes, sofas, dining sets, and home essentials to build your quotation.',
    cart_explore: 'Explore Shop All',
    cart_summary_title: 'Quotation Summary',
    cart_items_label: 'Selected Pieces',
    cart_est_subtotal: 'Estimated Subtotal',
    cart_est_total: 'Estimated Total',
    cart_note: 'Final colour/finish, custom dimensions, and Baguihati delivery timing will be confirmed by Mahabir Furniture.',
    cart_req_quote: 'Request Showroom Quotation',
    cart_send_wa: 'Send via WhatsApp',
    cart_print_pdf: 'Print / Save Branded PDF Estimate',
    cart_remove: 'Remove',
    cart_finish: 'Finish',
    cart_delivery_label: 'Local Delivery & Fitting',
    cart_delivery_val: 'Confirmed on Call',
    cart_view_full: 'View Full Cart & PDF Quote',

    wish_banner_eyebrow: 'Saved Items',
    wish_banner_title: 'Your Saved Wishlist',
    wish_banner_lead: 'Compare models, review dimensions, and move items directly into your showroom selection.',
    wish_empty_title: 'Your Wishlist Is Empty',
    wish_empty_desc: 'Save almirahs, beds, wardrobes, or sofas while exploring our showroom catalog.',
    wish_explore: 'Explore Collection',
    wish_move_cart: 'Move to Cart',

    cat_banner_eyebrow: 'Steel Furniture Categories',
    cat_banner_title: 'Browse by Steel Category',
    cat_banner_lead: 'Select a category below to explore almirahs, wardrobes, chesters, steel/iron/box beds, mattresses, sofas, dining sets, mandirs, alnas, fibre chairs, and shoe racks.',
    cat_max_budget: 'Max Budget',
    cat_any_price: 'Any Price',
    cat_all_cats: 'All Categories',
    cat_up_to_5k: 'Up to ₹5,000',
    cat_up_to_10k: 'Up to ₹10,000',
    cat_up_to_20k: 'Up to ₹20,000',
    cat_up_to_30k: 'Up to ₹30,000',
    cat_up_to_50k: 'Up to ₹50,000',
    cat_pieces_avail: 'Pieces Available',
    cat_piece_avail: 'Piece Available',
    cat_empty_title: 'No Pieces in This Filter',
    cat_empty_desc: 'Adjust the price filter above or explore our full showroom catalog.',

    pdp_add_cart: 'Add to Selection',
    pdp_save_wish: 'Save to Wishlist',
    pdp_saved_wish: 'Saved in Wishlist',
    pdp_req_quote: 'Request Price / Custom Quote',
    pdp_ask_wa: 'Ask on WhatsApp',
    pdp_dimensions: 'Dimensions',
    pdp_materials: 'Materials',
    pdp_availability: 'Availability',
    pdp_room: 'Room',
    pdp_share: 'Share Product',
    pdp_share_copied: 'Product link copied! Share with family or friends.',
    pdp_finish_label: 'Finish / Colour',
    pdp_avail_unit: 'available',
    pdp_related_eyebrow: 'More from Showroom',
    pdp_related_title: 'Similar & Related Items',
    pdp_explore_all: 'Explore All',
    pdp_recent_eyebrow: 'Your History',
    pdp_recent_title: 'Recently Viewed',
    room_Bedroom: 'Bedroom',
    'room_Living Room': 'Living Room',
    'room_Dining Room': 'Dining Room',
    'room_Storage & Pooja': 'Storage & Pooja',

    about_crumb: 'About Us',
    about_banner_eyebrow: 'Baguihati Heritage & Craft',
    about_banner_title: 'Built Strong for Indian Homes. Crafted with Care.',
    about_banner_lead: 'Every Mahabir steel almirah, box bed, and sofa is designed for decades of daily Kolkata family living.',
    about_story_eyebrow: 'Mahabir Furniture Atelier',
    about_story_title: 'Heavy-Gauge Steel & Trusted Craft Since Day One.',
    about_story_p2: 'Every piece is inspected for gauge strength, smooth lock action, and clean powder-coated finishing. Plus, our 0% Interest & Down Payment EMI facility makes upgrading your home furniture simple and affordable.',
    about_prov_eyebrow: 'Materials & Quality',
    about_prov_title: 'Built for Generations',
    about_cta_eyebrow: 'Visit or Enquire Today',
    about_cta_title: 'Looking for Custom Sizes or Bulk Orders?',
    about_book_btn: 'Book a Consultation',
    about_explore_btn: 'Explore Collection',

    admin_portal: 'Owner Portal',
    admin_signin_title: 'Owner & Admin Sign In',
    admin_login_subtitle: 'Sign in with your Supabase administrator credentials verified by Row Level Security.',
    admin_backend: 'Backend',
    admin_connected: 'Supabase Connected',
    admin_local_mode: 'Local Showcase Mode',
    admin_signin_btn: 'Access Dashboard',
    admin_email: 'Email',
    admin_password: 'Password',
    admin_update_keys: 'Update Supabase Keys',
    admin_connect_sb: 'Connect Supabase',
    admin_title: 'Showroom Administration',
    admin_view_site: 'View Live Site',
    admin_sb_config: 'Supabase Config',
    admin_signout: 'Sign Out',
    admin_kpi_pieces: 'Catalog Pieces',
    admin_kpi_low: 'Low / Reserved Stock',
    admin_kpi_cats: 'Categories',
    admin_kpi_enq: 'Open Enquiries',
    admin_tab_products: 'Products',
    admin_tab_categories: 'Categories',
    admin_tab_banners: 'Banners',
    admin_tab_editorial: 'Rooms & Testimonials',
    admin_tab_story: 'Story & About',
    admin_tab_settings: 'Showroom & Brand',
    admin_tab_enquiries: 'Enquiries',
    admin_tab_offers: 'Offer & Sale Popup',

    offer_default_badge: 'Special Sale Offer',
    offer_default_cta: 'Explore Offer',
    offer_close_btn: 'Close',
    offer_code_label: 'Offer Highlight / Code',

    shop_eyebrow: 'All Types of Steel & Home Furniture',
    shop_title: 'Showroom Catalog',
    shop_lead: 'Almirahs, steel & iron beds, particle board box beds, wardrobes, chester, mandir, alna, dining sets, mattresses, fibre chairs, shoe racks, sofas & sofa-cum-beds.',
    shop_search_label: 'Search Pieces',
    shop_search_placeholder: 'Search almirah, bed, wardrobe, mandir...',
    shop_cat_heading: 'Category',
    shop_all_cats: 'All Categories',
    shop_room_heading: 'Room',
    shop_all_rooms: 'All Rooms',
    shop_price_heading: 'Price Range (INR)',
    shop_price_min: 'Min',
    shop_price_max: 'Max',
    shop_avail_heading: 'Availability',
    shop_avail_all: 'All Availability',
    shop_sort_featured: 'Sort: Featured Curated',
    shop_sort_asc: 'Price: Low to High',
    shop_sort_desc: 'Price: High to Low',
    shop_sort_name: 'Name: A to Z',
    shop_filter_show: 'Filter & Search Products',
    shop_filter_hide: 'Hide Filters',
    shop_clear_filters: 'Reset Filters',
    shop_showing: 'Showing',
    shop_pieces: 'pieces',
    shop_no_match: 'No matching pieces found',
    shop_no_match_desc: 'Try clearing some filters or searching with a different furniture keyword.',

    contact_crumb: 'Contact & Showroom',
    contact_eyebrow: 'All Types of Steel Furniture Supplier',
    contact_banner_title: 'Visit Our Baguihati Showroom',
    contact_banner_lead: "0% Interest & Down Payment with EMI Facility on Purchase. Visit Baguihati, Jagatpur Roy's Market, Kol - 59 or reach proprietor Bapi Dey directly.",
    contact_form_eyebrow: 'Showroom Visit & Enquiry',
    contact_form_title: 'Book Visit or Request Quote',
    contact_type: 'Enquiry Type',
    contact_opt_visit: 'Baguihati Showroom Visit',
    contact_opt_general: 'Custom Size / Bulk Order / General Enquiry',
    contact_name: 'Full Name *',
    contact_name_ph: 'Your full name',
    contact_phone: 'Phone / WhatsApp *',
    contact_email: 'Email Address (Optional)',
    contact_date: 'Preferred Showroom Date (Optional)',
    contact_notes: 'Project Notes or Pieces of Interest *',
    contact_notes_ph: 'Share rooms, dimensions, or pieces you wish to inspect in person...',
    contact_submit: 'Confirm Request',
    contact_hours: 'Visiting Hours',
    contact_desk: 'Direct Desk',
    contact_quarter: 'Baguihati Showroom',
    contact_short_address: "Baguihati, Jagatpur Roy's Market",
    contact_emi_note: '0% Interest & Down Payment EMI Available',

    quote_title: 'Request Quotation / Custom Size',
    quote_order_type: 'Order Type',
    quote_opt_standard: 'Standard Showroom Piece',
    quote_opt_custom: 'Custom Size / Gauge Request',
    quote_opt_bulk: 'Bulk / Hostel / Office Order',
    quote_size_notes: 'Size, Quantity & Delivery Area',
    quote_submit: 'Submit Quotation Request',
    quote_cart_title: 'Submit Selection for Quotation',
    quote_cart_notes: 'Delivery Address & Project Timeline',
    quote_cart_submit: 'Send Quotation Request',

    enq_sent_eyebrow: 'Request Recorded',
    enq_sent_title: 'Enquiry Saved Successfully',
    enq_sent_desc: 'Your request is saved in our Baguihati showroom dashboard. Tap below to send an instant alert directly to Bapi Dey via WhatsApp or Text SMS.',
    enq_btn_whatsapp: 'Send Instant WhatsApp Alert',
    enq_btn_sms: 'Send Text SMS to +91 98364 20320',
    enq_btn_done: 'Done',
  },
  bn: {
    nav_shop_all: 'সব পণ্য',
    nav_almirah: 'আলমারি',
    nav_beds: 'খাট / বেড',
    nav_mandir: 'মন্দির',
    nav_sofa: 'সোফা',
    nav_categories: 'ক্যাটাগরি',
    nav_about: 'আমাদের কথা',
    nav_showroom: 'শোরুম',
    nav_home: 'হোম',
    nav_search: 'খুঁজুন',
    nav_wishlist: 'পছন্দ',
    nav_cart: 'কার্ট',
    nav_admin: 'অ্যাডমিন পোর্টাল',
    nav_menu: 'মেনু',
    nav_close: 'বন্ধ করুন',
    nav_explore: 'দেখুন',
    nav_brand_sub: 'স্টিল ফার্নিচার সাপ্লায়ার',
    search_placeholder: 'আলমারি, স্টিল/লোহার খাট, ওয়ার্ড্রোব, মন্দির, আলনা, সোফা খুঁজুন...',

    hero_eyebrow: 'বাগুইহাটি শোরুম · ০% সুদে EMI সুবিধা',
    hero_title: 'আপনার সাধ্য, আমাদের দায়িত্ব — স্টিল ও হোম ফার্নিচার হোক সবার নাগালে।',
    hero_subtitle: 'মজবুত স্টিল আলমারি, খাট, বক্স বেড, সোফা, মন্দির ও ডাইনিং সেট — সহজ ডাউন পেমেন্ট ও ০% EMI সুবিধায়।',
    hero_explore: 'সব ফার্নিচার দেখুন',
    visit_showroom: 'শোরুমে আসুন',
    get_directions: 'রাস্তা দেখুন (Maps)',
    get_directions_maps: 'Google Maps-এ রাস্তা দেখুন',
    browse_catalog: 'সব ফার্নিচার দেখুন',
    whatsapp_msg: 'WhatsApp-এ মেসেজ করুন',
    map_eyebrow: 'শোরুমের লোকেশন',
    map_title: 'Google Maps-এ মহাবীর ফার্নিচার খুঁজুন',
    open_google_maps: 'Google Maps-এ খুলুন',
    store_location: 'শোরুমের ঠিকানা',
    direct_contact: 'সরাসরি যোগাযোগ',
    col_almirah_title: 'আলমারি, ওয়ার্ড্রোব ও চেস্টার',
    col_beds_title: 'স্টিল, লোহা, বক্স খাট ও ম্যাট্রেস',
    col_living_title: 'মন্দির, সোফা, ডাইনিং ও আলনা',
    view_all: 'সব দেখুন',

    mq_emi: '০% সুদে সহজ ডাউন পেমেন্ট EMI',
    mq_delivery: 'বাগুইহাটি ও কলকাতায় দ্রুত ডেলিভারি',
    mq_steel: '১৮ ও ২০-গেজ হেভি CRCA স্টিল',
    mq_warranty: '১ বছরের হার্ডওয়্যার ওয়ারেন্টি',
    mq_termite: 'উইপোকা-প্রতিরোধী স্টিল ও ফাইবার',

    cat_best_seller: 'সেরা বিক্রি',
    'cat_almirah-wardrobe': 'আলমারি, ওয়ার্ড্রোব ও চেস্টার',
    'cat_beds-mattresses': 'স্টিল, লোহা ও বক্স খাট',
    'cat_sofa-seating': 'সোফা ও সোফা-কাম-বেড',
    'cat_dining-chairs': 'ডাইনিং সেট ও ফাইবার চেয়ার',
    'cat_mandir-pooja': 'মন্দির ও পূজা ইউনিট',
    'cat_alna-shoerack': 'আলনা ও ফাইবার শ্যু-র‍্যাক',

    craft_eyebrow: 'কেন মহাবীর স্টিল',
    craft_title: 'হেভি-গেজ CRCA স্টিল। উইপোকার কোনো ভয় নেই।',
    craft_lead: 'মহাবীরের প্রতিটি আলমারি, বক্স বেড, খাট ও ক্যাবিনেট মোটা CRCA স্টিল শিট এবং জং-প্রতিরোধী পাউডার কোটিং দিয়ে তৈরি—বছরের পর বছর নিশ্চিন্তে ব্যবহারের জন্য।',
    craft_p1_t: '১৮ ও ২০-গেজ হেভি স্টিল শিট',
    craft_p1_d: 'মজবুত ঝালাই ও ভারী স্টিল শিট, যা বেঁকে যায় না এবং উইপোকা বা নোনায় নষ্ট হয় না।',
    craft_p2_t: 'ওভেন-বেকড অ্যান্টি-রাস্ট পাউডার কোটিং',
    craft_p2_d: 'কলকাতার আর্দ্র আবহাওয়ায় জং-প্রতিরোধী আইভরি, টিক-ফিনিশ, মেরুন ও চারকোল রঙের টেকসই কোটিং।',
    craft_p3_t: '০% সুদে সহজ EMI সুবিধা',
    craft_p3_d: 'আলমারি, স্টিল খাট, বক্স বেড, সোফা ও ডাইনিং সেটে সহজ ডাউন পেমেন্ট ও ০% সুদে EMI।',

    sec_collections_eyebrow: 'শোরুম শোকেস',
    sec_collections_title: 'সেরা ফার্নিচার কালেকশন',
    sec_collections_cta: 'সব পণ্য দেখুন',
    sec_categories_eyebrow: 'ক্যাটাগরি অনুযায়ী দেখুন',
    sec_categories_title: 'ক্যাটাগরি অনুযায়ী খুঁজুন',
    sec_bestsellers_eyebrow: 'সবচেয়ে জনপ্রিয়',
    sec_bestsellers_title: 'বাগুইহাটি শোরুমে সেরা বিক্রি',
    sec_bestsellers_cta: 'সব দেখুন',
    sec_rooms_eyebrow: 'ঘর অনুযায়ী বাছুন',
    sec_rooms_title: 'হেভি-গেজ স্টিলে সাজান প্রতিটি ঘর',
    sec_testimonials_eyebrow: 'ক্রেতাদের মতামত',
    sec_testimonials_title: 'বাগুইহাটি ও কলকাতায় বিশ্বস্ত নাম',
    discover_heritage: 'আমাদের গুণমান জানুন',

    card_popular: 'জনপ্রিয়',
    card_sale: 'ছাড়',
    card_off: 'ছাড়',
    card_add_selection: 'কার্টে যোগ করুন',
    card_reserved: 'স্টক শেষ',
    stock_in_stock: 'শোরুমে আছে',
    stock_low_stock: 'অল্প স্টক বাকি',
    stock_made_to_order: 'অর্ডারে তৈরি হয়',
    stock_out_of_stock: 'বর্তমানে রিজার্ভড',
    stock_available: 'পাওয়া যাচ্ছে',

    footer_collections: 'কালেকশন',
    footer_services: 'শোরুম ও পরিষেবা',
    footer_craft: 'আমাদের গুণমান',
    footer_visit: 'বাগুইহাটি শোরুম ভিজিট',
    footer_wishlist: 'পছন্দের তালিকা',
    footer_cart: 'কার্ট ও কোটেশন',
    footer_admin: 'অ্যাডমিন ড্যাশবোর্ড',
    footer_rights: 'সর্বস্বত্ব সংরক্ষিত।',
    footer_developed_by: 'ডেভেলপড বাই',
    footer_prop_label: 'কর্ণধার',
    footer_emi: 'কেনাকাটায় ০% সুদে EMI ও সহজ ডাউন পেমেন্ট সুবিধা',
    footer_desc: 'সব ধরনের স্টিল ফার্নিচার সাপ্লায়ার। কেনাকাটায় ০% সুদে ও সহজ ডাউন পেমেন্টে EMI সুবিধা। শোরুম: বাগুইহাটি, জগৎপুর রায় মার্কেট, কলকাতা - ৫৯।',
    footer_hours: 'সোম – রবি · সকাল ১০:০০ – রাত ৯:০০',
    footer_address: 'বাগুইহাটি, জগৎপুর রায় মার্কেট, কলকাতা - ৫৯',
    footer_emergency: 'জরুরি নম্বর',

    cart_banner_eyebrow: 'নির্বাচিত পণ্য',
    cart_banner_title: 'আপনার কার্ট',
    cart_banner_lead: 'কালার ও সংখ্যা দেখে নিন, ব্র্যান্ডেড PDF কোটেশন প্রিন্ট করুন অথবা সরাসরি বাগুইহাটি শোরুমে পাঠান।',
    cart_empty_title: 'আপনার কার্ট এখন খালি',
    cart_empty_desc: 'কোটেশন তৈরি করতে স্টিল আলমারি, খাট, ওয়ার্ড্রোব, সোফা বা ডাইনিং সেট যোগ করুন।',
    cart_explore: 'সব ফার্নিচার দেখুন',
    cart_summary_title: 'কোটেশন হিসাব',
    cart_items_label: 'নির্বাচিত পণ্য',
    cart_est_subtotal: 'আনুমানিক মোট',
    cart_est_total: 'মোট আনুমানিক মূল্য',
    cart_note: 'ফাইনাল কালার, কাস্টম সাইজ এবং বাগুইহাটি ডেলিভারির সময় মহাবীর ফার্নিচার থেকে নিশ্চিত করা হবে।',
    cart_req_quote: 'কোটেশন রিকোয়েস্ট পাঠান',
    cart_send_wa: 'WhatsApp-এ পাঠান',
    cart_print_pdf: 'ব্র্যান্ডেড PDF / প্রিন্ট কোটেশন',
    cart_remove: 'বাদ দিন',
    cart_finish: 'কালার/ফিনিশ',
    cart_delivery_label: 'লোকাল ডেলিভারি ও ফিটিং',
    cart_delivery_val: 'ফোনে নিশ্চিত করা হবে',
    cart_view_full: 'কার্ট ও PDF কোটেশন দেখুন',

    wish_banner_eyebrow: 'সেভ করা আইটেম',
    wish_banner_title: 'পছন্দের তালিকা',
    wish_banner_lead: 'পছন্দের মডেল ও সাইজ তুলনা করুন এবং সহজেই কার্টে যোগ করুন।',
    wish_empty_title: 'পছন্দের তালিকা খালি',
    wish_empty_desc: 'পছন্দের আলমারি, খাট, সোফা বা ওয়ার্ড্রোব এখানে সেভ করে রাখুন।',
    wish_explore: 'কালেকশন দেখুন',
    wish_move_cart: 'কার্টে নিন',

    cat_banner_eyebrow: 'স্টিল ফার্নিচার ক্যাটাগরি',
    cat_banner_title: 'ক্যাটাগরি অনুযায়ী দেখুন',
    cat_banner_lead: 'নিচের যেকোনো ক্যাটাগরি বেছে আলমারি, ওয়ার্ড্রোব, খাট, ম্যাট্রেস, সোফা, ডাইনিং, মন্দির ও আলনা দেখুন।',
    cat_max_budget: 'সর্বোচ্চ বাজেট',
    cat_any_price: 'যেকোনো দাম',
    cat_all_cats: 'সব ক্যাটাগরি',
    cat_up_to_5k: '₹৫,০০০ পর্যন্ত',
    cat_up_to_10k: '₹১০,০০০ পর্যন্ত',
    cat_up_to_20k: '₹২০,০০০ পর্যন্ত',
    cat_up_to_30k: '₹৩০,০০০ পর্যন্ত',
    cat_up_to_50k: '₹৫০,০০০ পর্যন্ত',
    cat_pieces_avail: 'টি পণ্য পাওয়া যাচ্ছে',
    cat_piece_avail: 'টি পণ্য পাওয়া যাচ্ছে',
    cat_empty_title: 'এই বাজেটে কোনো পণ্য পাওয়া যায়নি',
    cat_empty_desc: 'উপরের বাজেট পরিবর্তন করুন অথবা সব ফার্নিচার দেখুন।',

    pdp_add_cart: 'কার্টে যোগ করুন',
    pdp_save_wish: 'পছন্দে সেভ করুন',
    pdp_saved_wish: 'পছন্দে সেভ করা আছে',
    pdp_req_quote: 'দাম / কাস্টম কোটেশন চান',
    pdp_ask_wa: 'WhatsApp-এ জিজ্ঞাসা করুন',
    pdp_dimensions: 'সাইজ / মাপ',
    pdp_materials: 'উপাদান',
    pdp_availability: 'স্টক অবস্থা',
    pdp_room: 'ঘরের ধরন',
    pdp_share: 'শেয়ার করুন',
    pdp_share_copied: 'প্রোডাক্ট লিংক কপি হয়েছে! WhatsApp-এ শেয়ার করুন।',
    pdp_finish_label: 'কালার / ফিনিশ',
    pdp_avail_unit: 'টি স্টকে আছে',
    pdp_related_eyebrow: 'শোরুমের আরও পণ্য',
    pdp_related_title: 'একই ধরনের আরও ফার্নিচার',
    pdp_explore_all: 'সব দেখুন',
    pdp_recent_eyebrow: 'আপনার দেখা',
    pdp_recent_title: 'সম্প্রতি দেখা পণ্য',
    room_Bedroom: 'বেডরুম',
    'room_Living Room': 'লিভিং রুম',
    'room_Dining Room': 'ডাইনিং রুম',
    'room_Storage & Pooja': 'স্টোরেজ ও পূজা',

    about_crumb: 'আমাদের কথা',
    about_banner_eyebrow: 'বাগুইহাটি শোরুম ও গুণমান',
    about_banner_title: 'মজবুত নির্মাণ। প্রতিদিনের পরিবারের ভরসা।',
    about_banner_lead: 'মহাবীরের প্রতিটি স্টিল আলমারি, বক্স বেড ও সোফা বছরের পর বছর টেকসই ব্যবহারের জন্য তৈরি।',
    about_story_eyebrow: 'মহাবীর ফার্নিচার শোরুম',
    about_story_title: 'হেভি-গেজ স্টিল ও নিখুঁত ফিনিশিংয়ের প্রতিশ্রুতি।',
    about_story_p2: 'প্রতিটি ফার্নিচার শোরুম থেকে দেওয়ার আগে গেজের মজবুতি, মসৃণ লক এবং পাউডার কোটিং যাচাই করা হয়। এছাড়াও ০% সুদে EMI ও সহজ ডাউন পেমেন্ট সুবিধায় যেকোনো ফার্নিচার কেনা আরও সহজ।',
    about_prov_eyebrow: 'উপাদান ও মান নিয়ন্ত্রণ',
    about_prov_title: 'প্রজন্মের পর প্রজন্মের জন্য তৈরি',
    about_cta_eyebrow: 'আজই ভিজিট বা ইনকোয়ারি করুন',
    about_cta_title: 'কাস্টম সাইজ বা বাল্ক অর্ডার দিতে চান?',
    about_book_btn: 'শোরুমে যোগাযোগ করুন',
    about_explore_btn: 'সব পণ্য দেখুন',

    admin_portal: 'ওনার পোর্টাল',
    admin_signin_title: 'ওনার ও অ্যাডমিন লগইন',
    admin_login_subtitle: 'নিরাপদ Row Level Security-সহ আপনার Supabase অ্যাডমিন অ্যাকাউন্ট দিয়ে লগইন করুন।',
    admin_backend: 'সার্ভার',
    admin_connected: 'Supabase সংযুক্ত আছে',
    admin_local_mode: 'লোকাল শোকেস মোড',
    admin_signin_btn: 'ড্যাশবোর্ড খুলুন',
    admin_email: 'ইমেইল',
    admin_password: 'পাসওয়ার্ড',
    admin_update_keys: 'Supabase কী আপডেট',
    admin_connect_sb: 'Supabase কানেক্ট',
    admin_title: 'শোরুম অ্যাডমিন ড্যাশবোর্ড',
    admin_view_site: 'লাইভ সাইট দেখুন',
    admin_sb_config: 'Supabase কনফিগ',
    admin_signout: 'লগআউট',
    admin_kpi_pieces: 'মোট ফার্নিচার',
    admin_kpi_low: 'অল্প / রিজার্ভড স্টক',
    admin_kpi_cats: 'মোট ক্যাটাগরি',
    admin_kpi_enq: 'নতুন ইনকোয়ারি',
    admin_tab_products: 'পণ্যসমূহ',
    admin_tab_categories: 'ক্যাটাগরি',
    admin_tab_banners: 'ব্যানার',
    admin_tab_editorial: 'রুম ও মতামত',
    admin_tab_story: 'গল্প ও আমাদের কথা',
        admin_tab_settings: 'শোরুম ও ব্র্যান্ড',
    admin_tab_enquiries: 'ইনকোয়ারি',
    admin_tab_offers: 'অফার ও সেল পপআপ',

    offer_default_badge: 'বিশেষ সেল অফার',
    offer_default_cta: 'অফার দেখুন',
    offer_close_btn: 'বন্ধ করুন',
    offer_code_label: 'অফার কোড / বিশেষ সুবিধা',

    shop_eyebrow: 'সব ধরনের স্টিল ও হোম ফার্নিচার',
    shop_title: 'শোরুম ক্যাটালগ',
    shop_lead: 'স্টিল আলমারি, স্টিল ও লোহার খাট, বক্স বেড, ওয়ার্ড্রোব, চেস্টার, মন্দির, আলনা, ডাইনিং সেট, ম্যাট্রেস, ফাইবার চেয়ার ও সোফা।',
    shop_search_label: 'পণ্য খুঁজুন',
    shop_search_placeholder: 'আলমারি, খাট, ওয়ার্ড্রোব, মন্দির খুঁজুন...',
    shop_cat_heading: 'ক্যাটাগরি',
    shop_all_cats: 'সব ক্যাটাগরি',
    shop_room_heading: 'ঘরের ধরন',
    shop_all_rooms: 'সব ঘর',
    shop_price_heading: 'দামের রেঞ্জ (₹)',
    shop_price_min: 'সর্বনিম্ন',
    shop_price_max: 'সর্বোচ্চ',
    shop_avail_heading: 'স্টক অবস্থা',
    shop_avail_all: 'সব স্টক',
    shop_sort_featured: 'সাজানো: জনপ্রিয় আগে',
    shop_sort_asc: 'দাম: কম থেকে বেশি',
    shop_sort_desc: 'দাম: বেশি থেকে কম',
    shop_sort_name: 'নাম: A থেকে Z',
    shop_filter_show: 'ফিল্টার ও সার্চ দেখুন',
    shop_filter_hide: 'ফিল্টার লুকান',
    shop_clear_filters: 'ফিল্টার রিসেট',
    shop_showing: 'দেখানো হচ্ছে',
    shop_pieces: 'টি পণ্য',
    shop_no_match: 'কোনো পণ্য পাওয়া যায়নি',
    shop_no_match_desc: 'অন্য নাম লিখে সার্চ করুন অথবা ফিল্টার রিসেট করুন।',

    contact_crumb: 'যোগাযোগ ও শোরুম',
    contact_eyebrow: 'সব ধরনের স্টিল ফার্নিচার সরবরাহকারী',
    contact_banner_title: 'আমাদের বাগুইহাটি শোরুমে আসুন',
    contact_banner_lead: '০% সুদে EMI ও ডাউন পেমেন্ট সুবিধা। চলে আসুন বাগুইহাটি, জগৎপুর রায় মার্কেট, কলকাতা - ৫৯ অথবা কথা বলুন কর্ণধার বাপি দে-র সাথে।',
    contact_form_eyebrow: 'শোরুম ভিজিট ও ইনকোয়ারি',
    contact_form_title: 'ভিজিট বুক করুন বা কোটেশন চান',
    contact_type: 'ইনকোয়ারির ধরন',
    contact_opt_visit: 'বাগুইহাটি শোরুম ভিজিট',
    contact_opt_general: 'কাস্টম সাইজ / বাল্ক অর্ডার / সাধারণ জিজ্ঞাসা',
    contact_name: 'পুরো নাম *',
    contact_name_ph: 'আপনার পুরো নাম লিখুন',
    contact_phone: 'ফোন / WhatsApp *',
    contact_email: 'ইমেইল (ঐচ্ছিক)',
    contact_date: 'শোরুমে আসার তারিখ (ঐচ্ছিক)',
    contact_notes: 'কোন ফার্নিচার বা মাপ প্রয়োজন তা লিখুন *',
    contact_notes_ph: 'কোন ঘর বা কোন ফার্নিচার ও সাইজ প্রয়োজন লিখুন...',
    contact_submit: 'রিকোয়েস্ট পাঠান',
    contact_hours: 'খোলার সময়',
    contact_desk: 'সরাসরি যোগাযোগ',
    contact_quarter: 'বাগুইহাটি শোরুম',
    contact_short_address: 'বাগুইহাটি, জগৎপুর রায় মার্কেট',
    contact_emi_note: '০% সুদে EMI ও সহজ ডাউন পেমেন্ট সুবিধা',

    quote_title: 'দাম ও কাস্টম সাইজ কোটেশন চান',
    quote_order_type: 'অর্ডারের ধরন',
    quote_opt_standard: 'শোরুমের রেডি মডেল',
    quote_opt_custom: 'কাস্টম সাইজ / গেজ রিকোয়েস্ট',
    quote_opt_bulk: 'বাল্ক / হোস্টেল / অফিস অর্ডার',
    quote_size_notes: 'সাইজ, সংখ্যা ও ডেলিভারি এলাকা',
    quote_submit: 'কোটেশন রিকোয়েস্ট পাঠান',
    quote_cart_title: 'নির্বাচিত পণ্যের কোটেশন পাঠান',
    quote_cart_notes: 'ডেলিভারির ঠিকানা ও কবে লাগবে',
    quote_cart_submit: 'কোটেশন রিকোয়েস্ট পাঠান',

    enq_sent_eyebrow: 'রিকোয়েস্ট জমা হয়েছে',
    enq_sent_title: 'আপনার ইনকোয়ারি সফলভাবে সেভ হয়েছে',
    enq_sent_desc: 'আপনার তথ্য আমাদের বাগুইহাটি শোরুম ড্যাশবোর্ডে জমা হয়েছে। দ্রুত রিপ্লাই পেতে নিচের বাটনে ট্যাপ করে WhatsApp বা মোবাইলে Text SMS পাঠিয়ে দিন।',
    enq_btn_whatsapp: 'WhatsApp-এ অ্যালার্ট পাঠান',
    enq_btn_sms: 'মোবাইলে Text SMS পাঠান',
    enq_btn_done: 'ঠিক আছে',
  },
};

export function getLang() {
  try {
    const val = localStorage.getItem(LANG_STORAGE_KEY);
    return val === 'bn' ? 'bn' : 'en';
  } catch {
    return 'en';
  }
}

export function t(key, fallback = '') {
  const lang = getLang();
  return DICT[lang]?.[key] || DICT.en[key] || fallback || key;
}

export function applyDomTranslations(root = document) {
  const lang = getLang();
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang;
  }
  root?.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) {
      const val = t(key, el.textContent);
      if (val) el.textContent = val;
    }
  });
  root?.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key) {
      const val = t(key, el.getAttribute('placeholder') || '');
      if (val) el.setAttribute('placeholder', val);
    }
  });
}

export function setLang(lang) {
  const next = lang === 'bn' ? 'bn' : 'en';
  try {
    localStorage.setItem(LANG_STORAGE_KEY, next);
  } catch {
    // ignore storage restriction
  }
  applyDomTranslations();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('mahabir:langchange', { detail: next }));
  }
  return next;
}

export function toggleLang() {
  return setLang(getLang() === 'bn' ? 'en' : 'bn');
}

export function onLangChange(handler) {
  if (typeof window === 'undefined') return () => {};
  const listener = (e) => handler(e.detail || getLang());
  window.addEventListener('mahabir:langchange', listener);
  return () => window.removeEventListener('mahabir:langchange', listener);
}

const BN_CATEGORIES = {
  'almirah-wardrobe': {
    eyebrow: 'স্টোরেজ ও আলমারি',
    description: 'প্রতিদিনের পারিবারিক ব্যবহারের জন্য মজবুত হেভি-গেজ স্টিল আলমারি, মাল্টি-ডোর ওয়ার্ড্রোব এবং কম্প্যাক্ট চেস্টার।',
  },
  'beds-mattresses': {
    eyebrow: 'বেডরুম ও ঘুম',
    description: 'মজবুত স্টিল খাট, রট আয়রন খাট, স্টোরেজ সহ পার্টিকল বোর্ড বক্স বেড এবং আরামদায়ক ম্যাট্রেস।',
  },
  'sofa-seating': {
    eyebrow: 'লিভিং ও বসার ঘর',
    description: 'আরামদায়ক লিভিং রুম সোফা সেট এবং জায়গা বাঁচানো কনভার্টিবল সোফা-কাম-বেড — ০% EMI সুবিধায়।',
  },
  'dining-chairs': {
    eyebrow: 'ডাইনিং ও চেয়ার',
    description: '৪-সিটার ও ৬-সিটার ডাইনিং সেট এবং ঘর, বারান্দা ও অনুষ্ঠানের জন্য টেকসই মোল্ডেড ফাইবার চেয়ার।',
  },
  'mandir-pooja': {
    eyebrow: 'ঠাকুর ঘর',
    description: 'প্রতিদিনের পূজার জন্য ড্রয়ার স্টোরেজ সহ ঐতিহ্যবাহী ও আধুনিক ডিজাইনের হোম মন্দির।',
  },
  'alna-shoerack': {
    eyebrow: 'দৈনন্দিন ব্যবহার',
    description: 'জামাকাপড় রাখার মজবুত স্টিল আলনা এবং ভেন্টিলেটেড ফাইবার শ্যু-র‍্যাক।',
  },
};

const BN_PRODUCTS = {
  'steel-almirah': {
    name: 'স্টিল আলমারি (২-ডোর ও ৩-ডোর আয়না সহ)',
    description: 'জং-প্রতিরোধী হেভি CRCA স্টিল শিট ও মসৃণ পাউডার কোটিংয়ে তৈরি, ভেতরে গোপন লকার, শাড়ির তাক ও মজবুত লক সহ। ২-ডোর ও ৩-ডোর সাইজে ০% সুদে EMI সুবিধায় পাওয়া যায়।',
  },
  wardrobe: {
    name: 'মাল্টি-ডোর ও স্লাইডিং ওয়ার্ড্রোব',
    description: 'কোট হ্যাঙ্গার, ভাঁজ করা কাপড়ের তাক ও নিচের স্টোরেজ ড্রয়ার সহ প্রশস্ত ওয়ার্ড্রোব — আধুনিক কলকাতা বেডরুমের উপযোগী স্লাইডিং ও হিঞ্জড ডোর অপশনে।',
  },
  chester: {
    name: '৪-ড্রয়ার ও ৫-ড্রয়ার চেস্টার',
    description: 'জামাকাপড় ও দৈনন্দিন জিনিস গুছিয়ে রাখার জন্য মসৃণ চ্যানেল ও উপরের লক-সুবিধাসহ মজবুত মাল্টি-ড্রয়ার চেস্টার।',
  },
  'steel-bed': {
    name: 'হেভি-ডিউটি স্টিল খাট (সিঙ্গল ও ডাবল)',
    description: '১০০% উইপোকা-প্রতিরোধী পাউডার-কোটেড টিউবুলার স্টিল খাট। বাড়ি, হোস্টেল বা পরিবারের জন্য অত্যন্ত টেকসই এবং জয়েন্টে কোনো শব্দ হয় না।',
  },
  'iron-bed': {
    name: 'রট আয়রন খাট (ডিজাইনার হেডবোর্ড)',
    description: 'হাতে ঝালাই করা শক্ত রট আয়রন ফ্রেম, উইপোকার ভয় নেই এবং সহজে খোলা ও সরানো যায়।',
  },
  'particle-board-box-bed': {
    name: 'পার্টিকল বোর্ড বক্স বেড (স্টোরেজ সহ)',
    description: 'বড় আন্ডার-বেড স্টোরেজ বক্স ও হেডবোর্ড তাক সহ কিং ও কুইন সাইজ বক্স বেড — কম্বল ও ট্রাভেল ব্যাগ রাখার আদর্শ এবং ০% EMI সুবিধায় লভ্য।',
  },
  mattress: {
    name: 'অর্থোপেডিক ও কয়ার-ফোম ম্যাট্রেস',
    description: 'পিঠের আরামদায়ক সাপোর্টের জন্য হাই-ডেনসিটি বন্ডেড ফোম ও সফট কাপড়ে তৈরি ম্যাট্রেস — ৪, ৫ ও ৬ ইঞ্চি পুরুত্বে।',
  },
  'sofa-set': {
    name: 'লিভিং রুম সোফা সেট (৩+১+১)',
    description: 'বড় পরিবারের বসার ঘরের জন্য আরামদায়ক ৫-সিটার সোফা সেট — সুয়েড বা লেদারেট ফিনিশে ০% ডাউন পেমেন্ট EMI সুবিধায়।',
  },
  'sofa-cum-bed': {
    name: 'কনভার্টিবল স্টিল সোফা-কাম-বেড',
    description: 'হেভি-ডিউটি স্টিল ফ্রেমের ৩-সিটার সোফা যা কয়েক সেকেন্ডেই আরামদায়ক ডাবল বেডে রূপান্তরিত হয় — ফ্ল্যাট ও গেস্ট রুমের জন্য দারুণ।',
  },
  'dining-set': {
    name: '৪-সিটার ও ৬-সিটার ডাইনিং সেট',
    description: 'জং-মুক্ত স্টেইনলেস স্টিল ফ্রেম, ১০মিমি টাফেন্ড গ্লাস টপ এবং গদি-দেওয়া আরামদায়ক চেয়ার সহ ডাইনিং সেট।',
  },
  'fibre-chair': {
    name: 'হেভি-ডিউটি ফাইবার চেয়ার (মোল্ডেড)',
    description: 'রোদ-বৃষ্টি সহনশীল মজবুত ভার্জিন পলিমার ফাইবার চেয়ার — বাড়ি, বারান্দা বা যেকোনো অনুষ্ঠানে সিঙ্গল বা বাল্ক সেটে পাওয়া যায়।',
  },
  mandir: {
    name: 'হোম পূজা মন্দির (ড্রয়ার সহ)',
    description: 'কারুকার্যময় গম্বুজ, প্রদীপ/প্রসাদ ট্রে এবং পূজার সামগ্রী রাখার ড্রয়ার সহ দেয়ালে ঝোলানো বা মেঝেতে রাখার উপযোগী মন্দির।',
  },
  'hanging-bars-alna': {
    name: 'স্টিল হ্যাঙ্গিং বার (আলনা / কাপড় রাখার স্ট্যান্ড)',
    description: 'শাড়ি, জামা ও তোয়ালে গুছিয়ে রাখার মোটা স্টেইনলেস বা পাউডার-কোটেড স্টিলের আলনা ও নিচে শ্যু-র‍্যাক সুবিধা সহ।',
  },
  'fibre-shoe-rack': {
    name: 'ফাইবার শ্যু-র‍্যাক (মাল্টি-টিয়ার ক্যাবিনেট)',
    description: 'জং ও জল-প্রতিরোধী হালকা কিন্তু মজবুত ফাইবার শ্যু-ক্যাবিনেট — ১২ থেকে ১৬ জোড়া জুতো ধুলোমুক্ত ও হাওয়া-চলাচল অবস্থায় রাখে।',
  },
};

const BN_TESTIMONIALS = [
  {
    match: 'Subrata',
    quote: '“বাগুইহাটি রায় মার্কেটের শোরুম থেকে ০% EMI-তে স্টিল আলমারি, বক্স বেড ও ম্যাট্রেস কিনেছি। গুণমান খুব ভালো এবং ডেলিভারিও খুব দ্রুত পেয়েছি।”',
    author: 'সুব্রত ও মৌসুমী ঘোষ',
    role: 'বাগুইহাটি, কলকাতা - ৫৯',
  },
  {
    match: 'Anirban',
    quote: '“এক ভিজিটেই সোফা-কাম-বেড, মন্দির, স্টিল আলনা আর ফাইবার শ্যু-র‍্যাক নিয়েছি। বাপি দে সঠিক দাম ও খুব ভালো পরামর্শ দিয়েছেন।”',
    author: 'অনির্বাণ চ্যাটার্জি',
    role: 'সল্টলেক, কলকাতা',
  },
  {
    match: 'Rituparna',
    quote: '“লোহার খাট, চেস্টার ও ফাইবার চেয়ারগুলো ভীষণ মজবুত — উইপোকার কোনো চিন্তা নেই এবং সময়মতো রাজারহাটের ফ্ল্যাটে পৌঁছে দিয়েছেন।”',
    author: 'ঋতুপর্ণা সেন',
    role: 'রাজারহাট / নিউটাউন',
  },
];

export function getLocalizedCategory(cat) {
  if (!cat) return cat;
  const bnName = t(`cat_${cat.slug}`, cat.name);
  if (getLang() !== 'bn') return cat;
  const mapped = BN_CATEGORIES[cat.slug] || {};
  return {
    ...cat,
    name: bnName,
    eyebrow: mapped.eyebrow || cat.eyebrow,
    description: mapped.description || cat.description,
  };
}

const BN_PRODUCT_BY_NAME = {
  almirah: 'স্টিল আলমারি',
  mandir: 'হোম পূজা মন্দির',
};

const CAT_SLUG_BY_EN_NAME = {
  'almirah, wardrobe & chester': 'almirah-wardrobe',
  'steel, iron & box beds': 'beds-mattresses',
  'sofa & sofa cum bed': 'sofa-seating',
  'dining set & fibre chairs': 'dining-chairs',
  'mandir & pooja units': 'mandir-pooja',
  'alna & fibre shoe rack': 'alna-shoerack',
};

export function getLocalizedCategoryLabel(slug, name = '') {
  if (slug) return t(`cat_${slug}`, name || slug);
  const matchedSlug = CAT_SLUG_BY_EN_NAME[String(name || '').trim().toLowerCase()];
  return matchedSlug ? t(`cat_${matchedSlug}`, name) : name;
}

export function getLocalizedProduct(product) {
  if (!product) return product;
  if (getLang() !== 'bn') return product;
  const mapped = BN_PRODUCTS[product.slug];
  if (!mapped) {
    const fallbackBn = BN_PRODUCT_BY_NAME[String(product.name || '').trim().toLowerCase()];
    return fallbackBn ? { ...product, name: fallbackBn } : product;
  }
  return {
    ...product,
    name: mapped.name,
    short_description: mapped.description,
    description: mapped.description,
  };
}

export function getLocalizedTestimonials(list = []) {
  if (getLang() !== 'bn' || !Array.isArray(list)) return list;
  return list.map((item) => {
    const matched = BN_TESTIMONIALS.find((b) => String(item.author || '').includes(b.match));
    return matched ? { quote: matched.quote, author: matched.author, role: matched.role } : item;
  });
}

export function getLocalizedLeadTime(text) {
  if (getLang() !== 'bn') return text;
  const raw = String(text || '');
  if (!raw || raw.includes('In Showroom')) return 'শোরুমে আছে — দ্রুত ডেলিভারি';
  return raw;
}
