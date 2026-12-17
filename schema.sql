-- =============================================================================
-- Архитектура БД интернет-магазина сети супермаркетов «Азия» (asiya.kz, г. Костанай)
-- Юридические лица: ИП «ТД АЗИЯ» (ИИН/БИН 691020300063) / ИП Мамедова Е.С.
-- СУБД: PostgreSQL 16+
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- 1. ТОРГОВЫЕ ТОЧКИ / СКЛАДЫ (6 действующих филиалов сети «Азия» в г. Костанай)
CREATE TABLE stores (
    id SERIAL PRIMARY KEY,
    external_1c_id UUID UNIQUE NOT NULL,            -- ГУИД склада/магазина в 1С:Предприятие
    code VARCHAR(32) UNIQUE NOT NULL,               -- Код филиала
    name VARCHAR(160) NOT NULL,                     -- Название и формат точки
    address VARCHAR(255) NOT NULL,                  -- Точный адрес в г. Костанай
    sector_name VARCHAR(120) NOT NULL,              -- Район / сектор доставки
    schedule_text VARCHAR(120) NOT NULL,            -- График работы
    phones VARCHAR(120) NOT NULL,                   -- Контактные телефоны филиала
    features TEXT,                                  -- Особенности и инфраструктура (пекарня, КСО, кафетерий, пандус)
    map_2gis_url VARCHAR(500),
    map_yandex_url VARCHAR(500),
    latitude NUMERIC(9, 6) NOT NULL,
    longitude NUMERIC(9, 6) NOT NULL,
    delivery_polygon JSONB,                         -- GeoJSON полигон зоны доставки филиала
    opening_time TIME NOT NULL DEFAULT '08:30:00',
    closing_time TIME NOT NULL DEFAULT '22:00:00',
    min_delivery_amount NUMERIC(10, 2) NOT NULL DEFAULT 5000.00,
    free_delivery_threshold NUMERIC(10, 2) NOT NULL DEFAULT 12000.00,
    base_delivery_fee NUMERIC(10, 2) NOT NULL DEFAULT 800.00,
    is_pickup_available BOOLEAN NOT NULL DEFAULT TRUE,
    is_delivery_available BOOLEAN NOT NULL DEFAULT TRUE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. КАТЕГОРИИ ТОВАРОВ (С приоритетом собственного производства «Азия»)
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    external_1c_id UUID UNIQUE NOT NULL,
    parent_id INT REFERENCES categories(id) ON DELETE SET NULL,
    slug VARCHAR(120) UNIQUE NOT NULL,
    name_ru VARCHAR(160) NOT NULL,
    name_kk VARCHAR(160),
    seo_title VARCHAR(180),
    seo_description VARCHAR(300),
    icon_emoji VARCHAR(16),
    sort_order INT NOT NULL DEFAULT 0,
    is_own_production_category BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX idx_categories_parent ON categories(parent_id);

-- 3. ТОВАРЫ (Мастер-каталог номенклатуры)
CREATE TYPE product_unit_type AS ENUM ('piece', 'weighted');

CREATE TABLE products (
    id BIGSERIAL PRIMARY KEY,
    external_1c_id UUID UNIQUE NOT NULL,
    sku VARCHAR(64) UNIQUE NOT NULL,
    barcode VARCHAR(64),
    category_id INT NOT NULL REFERENCES categories(id),
    slug VARCHAR(200) UNIQUE NOT NULL,
    name_ru VARCHAR(255) NOT NULL,
    name_kk VARCHAR(255),
    description TEXT,
    brand VARCHAR(120) DEFAULT 'Собственное производство «Азия»',
    country_origin VARCHAR(100) DEFAULT 'Казахстан, г. Костанай',
    image_url VARCHAR(500),
    
    -- Параметры штучного / весового товара
    unit_type product_unit_type NOT NULL DEFAULT 'piece',
    unit_label VARCHAR(20) NOT NULL DEFAULT 'шт',   -- 'шт', 'кг', 'уп'
    weight_step_grams INT,                          -- Шаг выбора для весовых: 100, 500, 1000 (г); NULL для штучных
    min_weight_grams INT,                           -- Минимальный вес заказа (напр. 100 г или 500 г)
    max_weight_grams INT DEFAULT 15000,
    avg_piece_weight_grams INT,

    -- Пищевая ценность (на 100 г) и признаки
    kcal_per_100g NUMERIC(6, 1),
    proteins_per_100g NUMERIC(5, 1),
    fats_per_100g NUMERIC(5, 1),
    carbs_per_100g NUMERIC(5, 1),
    shelf_life_days INT,
    is_own_production BOOLEAN NOT NULL DEFAULT FALSE, -- Плашка: «Собственное производство «Азия» — готовим сегодня из свежих ингредиентов»
    is_socially_significant BOOLEAN NOT NULL DEFAULT FALSE, -- СЗПТ (совместно с АО «СПК «Тобол»)
    is_monthly_novelty BOOLEAN NOT NULL DEFAULT FALSE,      -- Ежемесячная новинка цеха
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_name_trgm ON products USING gin (name_ru gin_trgm_ops);

-- 4. ОСТАТКИ И ЦЕНЫ ПО 6 ФИЛИАЛАМ (Мультискладовость)
CREATE TABLE store_inventory (
    store_id INT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    old_price NUMERIC(10, 2) CHECK (old_price IS NULL OR old_price > price),
    discount_percent INT GENERATED ALWAYS AS (
        CASE WHEN old_price IS NOT NULL AND old_price > 0
             THEN ROUND(((old_price - price) / old_price) * 100)::INT
             ELSE 0
        END
    ) STORED,
    promo_badge VARCHAR(60),
    stock_quantity NUMERIC(12, 3) NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
    reserved_quantity NUMERIC(12, 3) NOT NULL DEFAULT 0 CHECK (reserved_quantity >= 0),
    available_quantity NUMERIC(12, 3) GENERATED ALWAYS AS (GREATEST(stock_quantity - reserved_quantity, 0)) STORED,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (store_id, product_id)
);

-- 5. ПОЛЬЗОВАТЕЛИ, АДРЕСА И БОНУСНАЯ ПРОГРАММА «АЗИЯ»
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    phone VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(150),
    email VARCHAR(150),
    preferred_store_id INT REFERENCES stores(id),
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_login_at TIMESTAMPTZ
);

CREATE TABLE user_addresses (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    city VARCHAR(80) NOT NULL DEFAULT 'Костанай',
    street VARCHAR(150) NOT NULL,
    house VARCHAR(30) NOT NULL,
    apartment VARCHAR(30),
    entrance VARCHAR(20),
    floor VARCHAR(20),
    intercom VARCHAR(30),
    comment TEXT,
    latitude NUMERIC(9, 6),
    longitude NUMERIC(9, 6),
    assigned_store_id INT REFERENCES stores(id),
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE loyalty_cards (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    card_number VARCHAR(32) UNIQUE NOT NULL,
    external_1c_card_id UUID UNIQUE,
    balance NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (balance >= 0),
    cashback_tier_percent NUMERIC(4, 2) NOT NULL DEFAULT 3.00,
    is_blocked BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TYPE loyalty_tx_type AS ENUM ('accrual', 'redemption', 'expiration', 'refund_adjustment');

CREATE TABLE loyalty_transactions (
    id BIGSERIAL PRIMARY KEY,
    loyalty_card_id BIGINT NOT NULL REFERENCES loyalty_cards(id) ON DELETE CASCADE,
    order_id BIGINT,
    tx_type loyalty_tx_type NOT NULL,
    amount NUMERIC(10, 2) NOT NULL,
    description VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. КОРЗИНА И ЗАКАЗЫ (Включая индивидуальные заказы праздничных тортов)
CREATE TABLE carts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    session_token VARCHAR(128),
    store_id INT NOT NULL REFERENCES stores(id),
    fulfillment_type VARCHAR(20) NOT NULL DEFAULT 'delivery' CHECK (fulfillment_type IN ('delivery', 'pickup')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE cart_items (
    id BIGSERIAL PRIMARY KEY,
    cart_id UUID NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
    product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    quantity NUMERIC(10, 3) NOT NULL CHECK (quantity > 0),
    selected_step_grams INT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (cart_id, product_id)
);

CREATE TYPE order_status AS ENUM (
    'new',
    'picking',
    'picked',
    'out_for_delivery',
    'ready_for_pickup',
    'delivered',
    'cancelled'
);

CREATE TYPE payment_method_type AS ENUM (
    'kaspi_pay',
    'halyk_epay',
    'card_on_delivery',
    'cash_on_delivery'
);

CREATE TYPE payment_status_type AS ENUM ('pending', 'authorized_hold', 'paid', 'refunded', 'failed');

CREATE TABLE orders (
    id BIGSERIAL PRIMARY KEY,
    order_number VARCHAR(32) UNIQUE NOT NULL,
    external_1c_order_id UUID UNIQUE,
    user_id BIGINT NOT NULL REFERENCES users(id),
    store_id INT NOT NULL REFERENCES stores(id),
    fulfillment_type VARCHAR(20) NOT NULL CHECK (fulfillment_type IN ('delivery', 'pickup')),
    delivery_address_id BIGINT REFERENCES user_addresses(id),
    delivery_address_snapshot JSONB,
    delivery_slot_start TIMESTAMPTZ,
    delivery_slot_end TIMESTAMPTZ,
    status order_status NOT NULL DEFAULT 'new',
    picker_user_id BIGINT REFERENCES users(id),
    weight_replacement_policy VARCHAR(40) NOT NULL DEFAULT 'call_me'
        CHECK (weight_replacement_policy IN ('call_me', 'replace_similar', 'remove_item')),
    estimated_items_total NUMERIC(10, 2) NOT NULL,
    actual_items_total NUMERIC(10, 2),
    delivery_fee NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    bonus_spent NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    bonus_earned NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    final_payable_amount NUMERIC(10, 2) NOT NULL,
    payment_method payment_method_type NOT NULL,
    payment_status payment_status_type NOT NULL DEFAULT 'pending',
    kaspi_invoice_id VARCHAR(100),
    customer_comment TEXT,
    separate_thermo_packaging BOOLEAN NOT NULL DEFAULT TRUE, -- Отдельная упаковка горячей выпечки, заморозки и бытовой химии
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    picked_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ
);

CREATE TABLE order_items (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id BIGINT NOT NULL REFERENCES products(id),
    product_name_snapshot VARCHAR(255) NOT NULL,
    unit_type product_unit_type NOT NULL,
    unit_price NUMERIC(10, 2) NOT NULL,
    ordered_quantity NUMERIC(10, 3) NOT NULL CHECK (ordered_quantity > 0),
    ordered_line_total NUMERIC(10, 2) NOT NULL,
    actual_quantity NUMERIC(10, 3),
    actual_line_total NUMERIC(10, 2),
    is_substituted BOOLEAN NOT NULL DEFAULT FALSE,
    substituted_by_product_id BIGINT REFERENCES products(id),
    picker_note VARCHAR(255)
);

-- 7. ИНДИВИДУАЛЬНЫЕ ЗАКАЗЫ ПРАЗДНИЧНЫХ ТОРТОВ (Кондитерский цех «Азия»)
CREATE TABLE custom_cake_orders (
    id BIGSERIAL PRIMARY KEY,
    order_number VARCHAR(32) UNIQUE NOT NULL,
    user_phone VARCHAR(20) NOT NULL,
    customer_name VARCHAR(150) NOT NULL,
    pickup_store_id INT NOT NULL REFERENCES stores(id),
    event_type VARCHAR(80) NOT NULL,                -- День рождения, Юбилей, Свадьба, Детский праздник
    sponge_and_filling VARCHAR(150) NOT NULL,       -- Медовый, Красный бархат, Сливочно-ягодный, Шоколадный трюфель и т.д.
    desired_weight_kg NUMERIC(5, 2) NOT NULL CHECK (desired_weight_kg >= 1.5),
    event_date DATE NOT NULL,
    inscription_text VARCHAR(200),
    reference_image_url VARCHAR(500),
    customer_wishes TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'new_request',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. ЖУРНАЛ ОБМЕНА С 1С:ПРЕДПРИЯТИЕ
CREATE TABLE sync_1c_logs (
    id BIGSERIAL PRIMARY KEY,
    sync_type VARCHAR(50) NOT NULL,
    store_id INT REFERENCES stores(id),
    records_processed INT NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL,
    error_details TEXT,
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    finished_at TIMESTAMPTZ
);

-- =============================================================================
-- НАЧАЛЬНОЕ НАПОЛНЕНИЕ (SEED): 6 ПРОВЕРЕННЫХ ФИЛИАЛОВ СЕТИ «АЗИЯ» В Г. КОСТАНАЙ
-- =============================================================================
INSERT INTO stores (
    id, external_1c_id, code, name, address, sector_name, schedule_text, phones, features,
    map_2gis_url, map_yandex_url, latitude, longitude, opening_time, closing_time,
    min_delivery_amount, free_delivery_threshold, base_delivery_fee
) VALUES
(
    1, 'a1000000-0000-0000-0000-000000000001', 'KSN-ZHANA-KALA',
    'Супермаркет «Азия» (ЖК «Жана Кала»)',
    'г. Костанай, пр. Абая, 111 (район ЖК «Жана Кала»)',
    'ЖК «Жана Кала» / пр. Абая',
    'Ежедневно: 08:30–23:00',
    'Единая справочная / iptd_aziya69@mail.ru',
    'Кассы самообслуживания, собственная пекарня, кондитерская, горячая кулинария, пандус',
    'https://2gis.kz/kostanaj/firm/70000001077527232',
    'https://yandex.kz/maps/ru/org/aziya/32581048230/',
    53.214500, 63.631200, '08:30:00', '23:00:00', 5000.00, 12000.00, 800.00
),
(
    2, 'a1000000-0000-0000-0000-000000000002', 'KSN-9MKR',
    'ТД и супермаркет «Азия» (9-й мкр)',
    'г. Костанай, 9-й микрорайон, 6 / 6/1 (пересечение с ул. Воинов-Интернационалистов)',
    '9-й микрорайон / Юго-Запад',
    'Ежедневно: 08:30–22:00 (09:00–22:00)',
    '+7 (7142) 22-16-03, +7 (7142) 22-27-10',
    'Первый ТД сети (с 2003 г.), пекарня, большой кондитерский отдел, кулинария, пандус, парковка',
    'https://2gis.kz/kostanaj/firm/70000001035258473',
    'https://yandex.ru/maps/org/aziya/3270303600/',
    53.189400, 63.597800, '08:30:00', '22:00:00', 5000.00, 12000.00, 800.00
),
(
    3, 'a1000000-0000-0000-0000-000000000003', 'KSN-EXPRESS-MAILINA',
    'Супермаркет «Азия Экспресс»',
    'г. Костанай, ул. Б. Майлина, 21 (Привокзальный район)',
    'Привокзальный район / ул. Б. Майлина',
    'Пн–Пт: 08:30–22:00, Сб–Вс: 08:00–22:00',
    '+7 (7142) 53-52-48',
    'Свежая выпечка, кулинария, расширенный отдел овощей и фруктов, парковка и пандус',
    'https://2gis.kz/kostanaj/firm/70000001038203273',
    'https://yandex.kz/maps/ru/org/aziya_ekspress/236167822755/',
    53.226100, 63.612400, '08:30:00', '22:00:00', 5000.00, 12000.00, 800.00
),
(
    4, 'a1000000-0000-0000-0000-000000000004', 'KSN-CENTER-ALTYN',
    'ТЦ и продуктовый отдел «Азия» (Центр)',
    'г. Костанай, ул. Алтынсарина, 134А (угол ул. Амангельды, район Зеленого базара)',
    'Центр / район Зеленого базара',
    'Ежедневно: 09:00–21:00',
    '+7 (7142) 53-37-23',
    'Продуктовый отдел (1 этаж), кулинария, пекарня, кофе и чай с собой, торговые бутики',
    'https://2gis.kz/kostanaj/firm/70000001037573406',
    'https://yandex.ru/maps/org/aziya/165141213261/',
    53.211800, 63.628500, '09:00:00', '21:00:00', 5000.00, 12000.00, 750.00
),
(
    5, 'a1000000-0000-0000-0000-000000000005', 'KSN-ZAPAD-CHERN',
    'ТД и пекарня «Азия» (мкр Западный)',
    'г. Костанай, ул. Чернышевского, 68 / 68Б (мкр Западный)',
    'мкр Западный / ул. Чернышевского',
    'Ежедневно: 08:30–21:30 (09:00–20:30)',
    '+7 (7142) 39-03-66',
    'Производственная пекарня, кондитерский и хлебобулочный отдел, кулинария, продукты',
    'https://2gis.kz/kostanaj/firm/70000001036200715',
    'https://yandex.kz/maps/org/az_a/16053714008/',
    53.197200, 63.581100, '08:30:00', '21:30:00', 5000.00, 12000.00, 800.00
),
(
    6, 'a1000000-0000-0000-0000-000000000006', 'KSN-SKLAD-RABOCHAYA',
    'ТД и супермаркет «Азия» (район Складской)',
    'г. Костанай, ул. Рабочая, 169А (1 этаж)',
    'район Складской / ул. Рабочая',
    'Ежедневно: 09:00–20:00',
    '+7 (777) 241-62-88',
    'Пекарня, кондитерская, кулинария, уютная зона кафетерия для перекуса на месте',
    'https://2gis.kz/kostanaj/firm/70000001037535110',
    NULL,
    53.234500, 63.649000, '09:00:00', '20:00:00', 5000.00, 12000.00, 800.00
);
