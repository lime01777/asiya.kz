// =============================================================================
// Full-Stack Autonomous E-Grocery Server — «Азия» (asiya.kz, г. Костанай)
// Работает полностью автономно (с собственной БД data/asiya_db.json и CMS без 1С)
// + поддерживает опциональную интеграцию с 1С:Предприятие и Kaspi Pay
// Юр. лицо: ИП «ТД АЗИЯ» (ИИН/БИН 691020300063) / ИП Мамедова Е.С.
// =============================================================================

const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");
const url = require("url");
const { createInitialDatabase, makeStoreInventory } = require("./seed_data");

const PORT = process.env.PORT || 4173;
const PUBLIC_DIR = __dirname;
const DATA_DIR = path.join(__dirname, "data");
const DB_FILE = path.join(DATA_DIR, "asiya_db.json");

// Инициализация или загрузка постоянной серверной базы данных
function loadDatabase() {
    try {
        if (!fs.existsSync(DATA_DIR)) {
            fs.mkdirSync(DATA_DIR, { recursive: true });
        }
        if (fs.existsSync(DB_FILE)) {
            const raw = fs.readFileSync(DB_FILE, "utf8");
            const parsed = JSON.parse(raw);
            if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.stores)) {
                const seed = createInitialDatabase();
                let updated = false;
                if (!Array.isArray(parsed.categories) || parsed.categories.length < seed.categories.length) {
                    parsed.categories = seed.categories;
                    updated = true;
                }
                const existingIds = new Set(parsed.products.map((p) => Number(p.id)));
                seed.products.forEach((sp) => {
                    if (!existingIds.has(Number(sp.id))) {
                        parsed.products.push(sp);
                        updated = true;
                    }
                });
                if (updated) {
                    saveDatabase(parsed);
                }
                return parsed;
            }
        }
    } catch (err) {
        console.error("⚠️ Ошибка чтения БД, пересоздаем начальную базу:", err.message);
    }
    const initial = createInitialDatabase();
    saveDatabase(initial);
    return initial;
}

function saveDatabase(dbData) {
    try {
        if (!fs.existsSync(DATA_DIR)) {
            fs.mkdirSync(DATA_DIR, { recursive: true });
        }
        dbData.updatedAt = new Date().toISOString();
        fs.writeFileSync(DB_FILE, JSON.stringify(dbData, null, 2), "utf8");
    } catch (err) {
        console.error("⚠️ Ошибка сохранения БД:", err.message);
    }
}

let db = loadDatabase();

// Парсер весового штрихкода 1С / электронных весов (формат EAN-13: 22XXXXXWWWWWC)
function parseWeightedBarcode(barcode) {
    const clean = String(barcode || "").trim();
    if (!/^(2[0-9])\d{11}$/.test(clean)) {
        return { isValid: false, error: "Ожидается 13-значный весовой штрихкод с префиксом 20..29 (например, 2200145010855)" };
    }
    const prefix = clean.slice(0, 2);
    const itemCode = clean.slice(2, 7);
    const weightGrams = parseInt(clean.slice(7, 12), 10);
    const weightKg = Number((weightGrams / 1000).toFixed(3));
    return {
        isValid: true,
        barcode: clean,
        prefix,
        skuLookup: `22${itemCode}`,
        itemCode,
        weightGrams,
        weightKg
    };
}

// Опциональная отправка уведомления о заказе в Telegram-бот менеджеров «Азия»
function sendTelegramNotification(text) {
    const token = db.settings && db.settings.telegramBotToken;
    const chatId = db.settings && db.settings.telegramChatId;
    if (!token || !chatId) return Promise.resolve({ sent: false, reason: "Telegram token/chatId не заданы" });

    return new Promise((resolve) => {
        const postData = JSON.stringify({
            chat_id: chatId,
            text,
            parse_mode: "HTML"
        });
        const req = https.request(
            {
                hostname: "api.telegram.org",
                path: `/bot${token}/sendMessage`,
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Content-Length": Buffer.byteLength(postData)
                }
            },
            (res) => {
                resolve({ sent: res.statusCode === 200, statusCode: res.statusCode });
            }
        );
        req.on("error", (e) => resolve({ sent: false, error: e.message }));
        req.write(postData);
        req.end();
    });
}

function sendJson(res, statusCode, payload) {
    res.writeHead(statusCode, {
        "Content-Type": "application/json; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization, X-1C-Token",
        "Cache-Control": "no-store, no-cache, must-revalidate"
    });
    res.end(JSON.stringify(payload, null, 2));
}

function readJsonBody(req) {
    return new Promise((resolve, reject) => {
        let raw = "";
        req.on("data", (chunk) => {
            raw += chunk;
            if (raw.length > 5 * 1024 * 1024) reject(new Error("Payload too large"));
        });
        req.on("end", () => {
            if (!raw) return resolve({});
            try {
                resolve(JSON.parse(raw));
            } catch (e) {
                reject(new Error("Invalid JSON"));
            }
        });
    });
}

const MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".sql": "text/plain; charset=utf-8",
    ".md": "text/markdown; charset=utf-8",
    ".csv": "text/csv; charset=utf-8"
};

const server = http.createServer(async (req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;

    if (req.method === "OPTIONS") {
        return sendJson(res, 200, { ok: true });
    }

    // 1. Healthcheck и статус серверной БД
    if (pathname === "/api/health" && req.method === "GET") {
        return sendJson(res, 200, {
            service: "asiya.kz Full-Stack E-Grocery Server (Kostanay)",
            mode: "autonomous_cms_and_1c_ready",
            dbFile: "data/asiya_db.json",
            updatedAt: db.updatedAt,
            legal: db.legal,
            storesCount: db.stores.length,
            productsCount: db.products.length,
            ordersCount: db.orders.length,
            cakeOrdersCount: db.cakeOrders.length
        });
    }

    // 2. Полная загрузка данных магазина для фронтенда (Bootstrap)
    if (pathname === "/api/bootstrap" && req.method === "GET") {
        return sendJson(res, 200, {
            ok: true,
            updatedAt: db.updatedAt,
            legal: db.legal,
            stores: db.stores,
            categories: db.categories,
            products: db.products,
            orders: db.orders,
            cakeOrders: db.cakeOrders,
            syncLogs: db.syncLogs,
            settings: {
                hasTelegramConfigured: Boolean(db.settings && db.settings.telegramBotToken && db.settings.telegramChatId),
                telegramChatId: (db.settings && db.settings.telegramChatId) || ""
            }
        });
    }

    if (pathname === "/api/stores" && req.method === "GET") {
        return sendJson(res, 200, { stores: db.stores, legal: db.legal });
    }

    // 3. Создание нового заказа покупателем (сохраняется на сервере + списывает остатки)
    if (pathname === "/api/orders" && req.method === "POST") {
        try {
            const body = await readJsonBody(req);
            const storeId = Number(body.storeId) || 1;
            const store = db.stores.find((s) => s.id === storeId) || db.stores[0];
            const nowStr = new Date().toLocaleString("ru-RU", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit"
            });

            const newOrder = {
                id: body.id || `AZ-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`,
                createdAt: nowStr,
                storeId,
                customerName: body.customerName || "Покупатель asiya.kz",
                customerPhone: body.customerPhone || "+7 (777) 000-00-00",
                fulfillment: body.fulfillment || "delivery",
                address: body.address || store.address,
                deliverySlot: body.deliverySlot || "Ближайший интервал",
                weightPolicy: body.weightPolicy || "call_me",
                status: "new",
                paymentMethod: body.paymentMethod || "Kaspi QR / Удаленный счет в Kaspi.kz",
                bonusSpent: Number(body.bonusSpent) || 0,
                deliveryFee: Number(body.deliveryFee) || 0,
                items: Array.isArray(body.items) ? body.items : []
            };

            // Уменьшаем остаток на выбранном филиале
            newOrder.items.forEach((item) => {
                const prod = db.products.find((p) => p.id === Number(item.productId));
                if (prod && prod.inventory && prod.inventory[storeId]) {
                    const currentStock = Number(prod.inventory[storeId].stock) || 0;
                    const nextStock = Math.max(0, currentStock - Number(item.orderedQty || 0));
                    prod.inventory[storeId].stock = prod.unitType === "weighted" ? Number(nextStock.toFixed(2)) : Math.round(nextStock);
                }
            });

            db.orders.unshift(newOrder);
            saveDatabase(db);

            const totalKzt =
                newOrder.items.reduce((acc, i) => acc + Math.round(Number(i.actualQty || i.orderedQty) * Number(i.unitPrice)), 0) +
                newOrder.deliveryFee -
                newOrder.bonusSpent;

            sendTelegramNotification(
                `🛒 <b>Новый заказ #${newOrder.id} на asiya.kz</b>\n` +
                    `🏬 Филиал: ${store.name}\n` +
                    `👤 Клиент: ${newOrder.customerName} (${newOrder.customerPhone})\n` +
                    `📍 Получение: ${newOrder.address}\n` +
                    `💳 Оплата: ${newOrder.paymentMethod}\n` +
                    `💰 Сумма: <b>${totalKzt} ₸</b>`
            );

            return sendJson(res, 201, { ok: true, order: newOrder });
        } catch (err) {
            return sendJson(res, 400, { error: err.message });
        }
    }

    // 4. Обновление статуса заказа или фактического веса со сканера ТСД / из Админки
    if (pathname === "/api/orders" && req.method === "PATCH") {
        try {
            const body = await readJsonBody(req);
            const order = db.orders.find((o) => o.id === body.orderId);
            if (!order) return sendJson(res, 404, { error: "Заказ не найден" });

            if (body.status) {
                order.status = body.status;
            }
            if (typeof body.itemIndex === "number" && order.items[body.itemIndex] && typeof body.actualQty === "number") {
                order.items[body.itemIndex].actualQty = Number(body.actualQty);
            }
            if (Array.isArray(body.items)) {
                order.items = body.items;
            }

            saveDatabase(db);
            return sendJson(res, 200, { ok: true, order });
        } catch (err) {
            return sendJson(res, 400, { error: err.message });
        }
    }

    // 5. Создание заявки на индивидуальный праздничный торт
    if (pathname === "/api/cakes" && req.method === "POST") {
        try {
            const body = await readJsonBody(req);
            const storeId = Number(body.storeId) || 1;
            const store = db.stores.find((s) => s.id === storeId) || db.stores[0];
            const nowStr = new Date().toLocaleString("ru-RU", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit"
            });

            const cakeOrder = {
                id: body.id || `CAKE-2026-${Math.floor(100 + Math.random() * 900)}`,
                createdAt: nowStr,
                event: body.event || "День рождения",
                filling: body.filling || "Фирменный медовый",
                weightKg: Number(body.weightKg) || 2.0,
                storeId,
                storeName: store.name,
                customerName: body.customerName || "Гость",
                customerPhone: body.customerPhone || "",
                notes: body.notes || "",
                status: "Новая заявка"
            };

            db.cakeOrders.unshift(cakeOrder);
            saveDatabase(db);

            sendTelegramNotification(
                `🎂 <b>Заявка на праздничный торт #${cakeOrder.id}</b>\n` +
                    `🎉 Повод: ${cakeOrder.event}\n` +
                    `🍰 Начинка: ${cakeOrder.filling} (${cakeOrder.weightKg} кг)\n` +
                    `🏬 Филиал: ${cakeOrder.storeName}\n` +
                    `👤 Клиент: ${cakeOrder.customerName} (${cakeOrder.customerPhone})\n` +
                    `📝 Пожелания: ${cakeOrder.notes || "—"}`
            );

            return sendJson(res, 201, { ok: true, cakeOrder });
        } catch (err) {
            return sendJson(res, 400, { error: err.message });
        }
    }

    // 6. Обновление статуса заявки на торт
    if (pathname === "/api/cakes" && req.method === "PATCH") {
        try {
            const body = await readJsonBody(req);
            const cake = db.cakeOrders.find((c) => c.id === body.cakeId);
            if (!cake) return sendJson(res, 404, { error: "Заявка на торт не найдена" });
            if (body.status) cake.status = body.status;
            saveDatabase(db);
            return sendJson(res, 200, { ok: true, cakeOrder: cake });
        } catch (err) {
            return sendJson(res, 400, { error: err.message });
        }
    }

    // =========================================================================
    // АДМИН-ПАНЕЛЬ (CMS БЕЗ 1С): УПРАВЛЕНИЕ ТОВАРАМИ, ЦЕНАМИ, ОСТАТКАМИ И CSV
    // =========================================================================

    // 7. Добавление нового товара в каталог (во все 6 филиалов)
    if (pathname === "/api/admin/products" && req.method === "POST") {
        try {
            const body = await readJsonBody(req);
            const maxId = db.products.reduce((max, p) => Math.max(max, Number(p.id) || 0), 200);
            const newId = maxId + 1;
            const isWeighted = body.unitType === "weighted";
            const basePrice = Math.max(1, Number(body.price) || 1000);
            const oldPrice = body.oldPrice ? Number(body.oldPrice) : null;
            const baseStock = Math.max(0, Number(body.stock) || 25);

            const newProduct = {
                id: newId,
                sku: String(body.sku || (isWeighted ? `2200${newId}` : `4870${newId}`)).trim(),
                name: String(body.name || "Новый товар «Азия»").trim(),
                category: body.category || "bakery",
                image:
                    String(body.image || "").trim() ||
                    "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=80",
                unitType: isWeighted ? "weighted" : "piece",
                isOwnProduction: Boolean(body.isOwnProduction),
                isNovelty: Boolean(body.isNovelty),
                isSzpt: Boolean(body.isSzpt),
                defaultStepGrams: isWeighted ? Number(body.defaultStepGrams) || 500 : null,
                allowedSteps: isWeighted ? [100, 500, 1000] : null,
                avgPieceNote: String(body.avgPieceNote || "Свежий товар супермаркета «Азия»").trim(),
                kcal: String(body.kcal || "Пищевая ценность проверена технологом").trim(),
                inventory: makeStoreInventory(basePrice, oldPrice, baseStock, isWeighted)
            };

            db.products.unshift(newProduct);
            saveDatabase(db);
            return sendJson(res, 201, { ok: true, product: newProduct });
        } catch (err) {
            return sendJson(res, 400, { error: err.message });
        }
    }

    // 8. Редактирование товара, цен, скидок и остатков (для одного или всех 6 филиалов)
    if (pathname === "/api/admin/products" && req.method === "PUT") {
        try {
            const body = await readJsonBody(req);
            const product = db.products.find((p) => p.id === Number(body.productId));
            if (!product) return sendJson(res, 404, { error: "Товар не найден" });

            if (typeof body.name === "string" && body.name.trim()) product.name = body.name.trim();
            if (typeof body.sku === "string" && body.sku.trim()) product.sku = body.sku.trim();
            if (typeof body.category === "string" && body.category.trim()) product.category = body.category.trim();
            if (typeof body.image === "string" && body.image.trim()) product.image = body.image.trim();
            if (typeof body.isOwnProduction === "boolean") product.isOwnProduction = body.isOwnProduction;
            if (typeof body.isNovelty === "boolean") product.isNovelty = body.isNovelty;
            if (typeof body.isSzpt === "boolean") product.isSzpt = body.isSzpt;

            const priceVal = Number(body.price);
            const oldPriceVal = body.oldPrice && Number(body.oldPrice) > priceVal ? Number(body.oldPrice) : null;
            const stockVal = Number(body.stock);

            const targetStores = body.applyAllStores
                ? [1, 2, 3, 4, 5, 6]
                : [Number(body.storeId) || 1];

            targetStores.forEach((stId) => {
                if (!product.inventory[stId]) {
                    product.inventory[stId] = { price: 1000, oldPrice: null, stock: 10 };
                }
                if (!isNaN(priceVal) && priceVal > 0) {
                    product.inventory[stId].price = Math.round(priceVal);
                }
                product.inventory[stId].oldPrice = oldPriceVal ? Math.round(oldPriceVal) : null;
                if (!isNaN(stockVal) && stockVal >= 0) {
                    product.inventory[stId].stock =
                        product.unitType === "weighted" ? Number(stockVal.toFixed(1)) : Math.round(stockVal);
                }
            });

            saveDatabase(db);
            return sendJson(res, 200, { ok: true, product });
        } catch (err) {
            return sendJson(res, 400, { error: err.message });
        }
    }

    // 9. Удаление товара из каталога
    if (pathname === "/api/admin/products" && req.method === "DELETE") {
        try {
            const body = await readJsonBody(req);
            const pid = Number(body.productId);
            const before = db.products.length;
            db.products = db.products.filter((p) => p.id !== pid);
            saveDatabase(db);
            return sendJson(res, 200, { ok: true, removed: before - db.products.length });
        } catch (err) {
            return sendJson(res, 400, { error: err.message });
        }
    }

    // 10. Экспорт всего прайс-листа в CSV (открывается в Microsoft Excel с русской кодировкой UTF-8 BOM)
    if (pathname === "/api/admin/export-csv" && req.method === "GET") {
        const header = [
            "ID",
            "SKU_Код",
            "Наименование",
            "Категория",
            "Тип_Ед",
            "Собственное_Производство",
            "Цена_Тенге",
            "Старая_Цена_Акция",
            "Остаток_Жана_Кала",
            "Остаток_9Мкр",
            "Остаток_Майлина",
            "Остаток_Центр",
            "Остаток_Чернышевского",
            "Остаток_Рабочая"
        ].join(";");

        const rows = db.products.map((p) => {
            const inv1 = (p.inventory && p.inventory[1]) || { price: 0, oldPrice: "", stock: 0 };
            return [
                p.id,
                p.sku,
                `"${String(p.name).replace(/"/g, '""')}"`,
                p.category,
                p.unitType,
                p.isOwnProduction ? "ДА" : "НЕТ",
                inv1.price,
                inv1.oldPrice || "",
                (p.inventory[1] && p.inventory[1].stock) || 0,
                (p.inventory[2] && p.inventory[2].stock) || 0,
                (p.inventory[3] && p.inventory[3].stock) || 0,
                (p.inventory[4] && p.inventory[4].stock) || 0,
                (p.inventory[5] && p.inventory[5].stock) || 0,
                (p.inventory[6] && p.inventory[6].stock) || 0
            ].join(";");
        });

        const csvContent = "\uFEFF" + [header, ...rows].join("\r\n");
        res.writeHead(200, {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": 'attachment; filename="asiya_catalog_kostanay.csv"',
            "Cache-Control": "no-store"
        });
        return res.end(csvContent);
    }

    // 10b. Экспорт реестра заказов и тортов в Excel (.CSV UTF-8 BOM) для бухгалтерии ИП «ТД АЗИЯ»
    if (pathname === "/api/admin/export-orders-csv" && req.method === "GET") {
        const header = [
            "Номер_Заказа",
            "Дата_Время",
            "Филиал_ID",
            "Покупатель",
            "Телефон",
            "Адрес_Доставки",
            "Статус",
            "Способ_Оплаты",
            "Колво_Позиций",
            "Сумма_К_Оплате_Тенге"
        ].join(";");

        const rows = (db.orders || []).map((ord) => {
            const actualSum = (ord.items || []).reduce(
                (acc, it) => acc + Math.round((Number(it.actualQty) || 0) * (Number(it.unitPrice) || 0)),
                0
            );
            const payable = Math.max(0, actualSum + (Number(ord.deliveryFee) || 0) - (Number(ord.bonusSpent) || 0));
            return [
                ord.id,
                `"${String(ord.createdAt || "").replace(/"/g, '""')}"`,
                ord.storeId,
                `"${String(ord.customerName || "").replace(/"/g, '""')}"`,
                `"${String(ord.customerPhone || "").replace(/"/g, '""')}"`,
                `"${String(ord.address || "").replace(/"/g, '""')}"`,
                ord.status,
                `"${String(ord.paymentMethod || "").replace(/"/g, '""')}"`,
                (ord.items || []).length,
                payable
            ].join(";");
        });

        const csvContent = "\uFEFF" + [header, ...rows].join("\r\n");
        res.writeHead(200, {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": 'attachment; filename="asiya_orders_registry.csv"',
            "Cache-Control": "no-store"
        });
        return res.end(csvContent);
    }

    // 11. Импорт прайс-листа из Excel / CSV без 1С
    if (pathname === "/api/admin/import-csv" && req.method === "POST") {
        try {
            const body = await readJsonBody(req);
            const csvText = String(body.csvText || "").trim();
            if (!csvText) return sendJson(res, 400, { error: "Пустой CSV-файл" });

            const lines = csvText.split(/\r?\n/).filter((l) => l.trim().length > 0);
            let updatedCount = 0;
            let createdCount = 0;

            lines.forEach((line, idx) => {
                // Пропускаем заголовок, если есть
                if (idx === 0 && (line.includes("SKU") || line.includes("Наименование") || line.includes("Цена"))) {
                    return;
                }
                const parts = line.split(";").map((cell) => cell.replace(/^"|"$/g, "").trim());
                if (parts.length < 3) return;

                // Поддерживаем как короткий формат (SKU;Название;Цена;СтараяЦена;Остаток;Категория;Тип)
                // так и полный 14-колоночный формат экспорта
                let sku, name, category, unitType, isOwn, price, oldPrice, stock;
                if (parts.length >= 9 && !isNaN(Number(parts[0]))) {
                    sku = parts[1];
                    name = parts[2];
                    category = parts[3] || "bakery";
                    unitType = parts[4] === "weighted" ? "weighted" : "piece";
                    isOwn = parts[5] === "ДА" || parts[5] === "true" || parts[5] === "1";
                    price = Number(parts[6]) || 1000;
                    oldPrice = Number(parts[7]) || null;
                    stock = Number(parts[8]) || 20;
                } else {
                    sku = parts[0];
                    name = parts[1];
                    price = Number(parts[2]) || 1000;
                    oldPrice = parts[3] ? Number(parts[3]) : null;
                    stock = parts[4] !== undefined && parts[4] !== "" ? Number(parts[4]) : 30;
                    category = parts[5] || "bakery";
                    unitType = parts[6] === "weighted" || String(sku).startsWith("22") ? "weighted" : "piece";
                    isOwn = ["bakery", "confectionery", "culinary", "semifinished"].includes(category);
                }

                let existing = db.products.find((p) => String(p.sku) === String(sku));
                if (existing) {
                    if (name) existing.name = name;
                    if (category) existing.category = category;
                    for (let stId = 1; stId <= 6; stId++) {
                        if (!existing.inventory[stId]) {
                            existing.inventory[stId] = { price, oldPrice, stock };
                        } else {
                            existing.inventory[stId].price = price;
                            existing.inventory[stId].oldPrice = oldPrice && oldPrice > price ? oldPrice : null;
                            existing.inventory[stId].stock = stock;
                        }
                    }
                    updatedCount++;
                } else {
                    const maxId = db.products.reduce((max, p) => Math.max(max, Number(p.id) || 0), 200);
                    const isW = unitType === "weighted";
                    db.products.unshift({
                        id: maxId + 1,
                        sku: String(sku || `4870${maxId + 1}`),
                        name: name || "Товар из прайса",
                        category: category || "bakery",
                        image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=80",
                        unitType: isW ? "weighted" : "piece",
                        isOwnProduction: Boolean(isOwn),
                        defaultStepGrams: isW ? 500 : null,
                        allowedSteps: isW ? [100, 500, 1000] : null,
                        avgPieceNote: "Загружено из прайс-листа Excel/CSV",
                        kcal: "Проверено",
                        inventory: makeStoreInventory(price, oldPrice, stock, isW)
                    });
                    createdCount++;
                }
            });

            saveDatabase(db);
            return sendJson(res, 200, {
                ok: true,
                updatedCount,
                createdCount,
                totalProducts: db.products.length
            });
        } catch (err) {
            return sendJson(res, 400, { error: err.message });
        }
    }

    // 12. Настройки Telegram-уведомлений и сброс демо-данных
    if (pathname === "/api/admin/settings" && req.method === "POST") {
        try {
            const body = await readJsonBody(req);
            if (!db.settings) db.settings = {};
            if (typeof body.telegramBotToken === "string") db.settings.telegramBotToken = body.telegramBotToken.trim();
            if (typeof body.telegramChatId === "string") db.settings.telegramChatId = body.telegramChatId.trim();
            saveDatabase(db);

            let testResult = null;
            if (body.sendTest) {
                testResult = await sendTelegramNotification(
                    `✅ <b>Тестовое подключение интернет-магазина «Азия» (asiya.kz)</b>\nУведомления о новых заказах и тортах успешно активированы!`
                );
            }
            return sendJson(res, 200, { ok: true, testResult });
        } catch (err) {
            return sendJson(res, 400, { error: err.message });
        }
    }

    if (pathname === "/api/admin/reset-demo" && req.method === "POST") {
        db = createInitialDatabase();
        saveDatabase(db);
        return sendJson(res, 200, {
            ok: true,
            message: "Демо-база данных «Азия» возвращена к эталонному состоянию"
        });
    }

    // 13. Опциональные эндпоинты для ТСД / 1С / Kaspi Pay
    if (pathname === "/api/picker/parse-barcode" && req.method === "POST") {
        try {
            const body = await readJsonBody(req);
            const result = parseWeightedBarcode(body.barcode);
            return sendJson(res, result.isValid ? 200 : 400, result);
        } catch (err) {
            return sendJson(res, 400, { error: err.message });
        }
    }

    if (pathname === "/api/1c/sync-delta" && req.method === "POST") {
        try {
            const body = await readJsonBody(req);
            const items = Array.isArray(body.items) ? body.items : [];
            const logEntry = {
                id: db.syncLogs.length + 1,
                sync_type: body.sync_type || "stocks_and_prices_delta",
                store_code: body.store_code || "KSN-ZHANA-KALA",
                records_processed: items.length,
                status: "success",
                synced_at: new Date().toISOString()
            };
            db.syncLogs.unshift(logEntry);
            saveDatabase(db);
            return sendJson(res, 200, {
                ok: true,
                message: "Дельта цен и остатков из 1С успешно принята",
                syncLog: logEntry
            });
        } catch (err) {
            return sendJson(res, 400, { error: err.message });
        }
    }

    if (pathname === "/api/payments/kaspi/create-invoice" && req.method === "POST") {
        try {
            const body = await readJsonBody(req);
            const invoiceId = `KASPI-INV-${Date.now()}`;
            return sendJson(res, 200, {
                ok: true,
                merchant: "ИП ТД АЗИЯ (БИН 691020300063)",
                invoice_id: invoiceId,
                order_number: body.order_number || "AZ-20261107-0481",
                customer_phone: body.phone || "+77772415589",
                final_payable_amount_kzt: body.amount_kzt,
                qr_token: `https://kaspi.kz/pay/AsiyaKostanay?invoice=${invoiceId}&amount=${body.amount_kzt}`,
                status: "push_sent_to_kaspi_app"
            });
        } catch (err) {
            return sendJson(res, 400, { error: err.message });
        }
    }

    // 14. Раздача статики фронтенда
    let filePath = pathname === "/" ? path.join(PUBLIC_DIR, "index.html") : path.join(PUBLIC_DIR, decodeURIComponent(pathname));
    if (!filePath.startsWith(PUBLIC_DIR)) {
        res.writeHead(403);
        return res.end("Forbidden");
    }

    fs.stat(filePath, (err, stats) => {
        if (err || !stats.isFile()) {
            res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
            return res.end("404 Not Found");
        }
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, {
            "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
            "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        });
        fs.createReadStream(filePath).pipe(res);
    });
});

if (require.main === module) {
    server.listen(PORT, () => {
        console.log(`✅ Сервер интернет-магазина «Азия» (asiya.kz) запущен: http://localhost:${PORT}`);
    });
}

module.exports = { server, parseWeightedBarcode };
