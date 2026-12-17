# Спецификация API-контрактов: обмен с 1С:Предприятие, Kaspi Pay и ТСД сборщика (`asiya.kz`)

Документ описывает JSON-контракты REST API для синхронизации интернет-магазина **«Азия» (г. Костанай)** с учетной системой **1С:Предприятие (УТ / Розница / ERP для Казахстана)**, платежным шлюзом **Kaspi Pay** и мобильным терминалом сборщика заказов (ТСД).

---

## 1. Дельта-обмен остатками и ценами из 1С по 6 филиалам Костаная

**Эндпоинт:** `POST /api/1c/sync-delta`  
**Частота вызова:** каждые 2–3 минуты (по изменениям регистров 1С) или по триггеру проведения документа переоценки/реализации.  
**Заголовок авторизации:** `X-1C-Token: <secret_token>`

### Пример JSON-запроса от 1С

```json
{
  "sync_id": "9f8c71d2-4b1a-4c32-9a10-08e44b19c001",
  "sync_type": "stocks_and_prices_delta",
  "store_external_1c_id": "a1000000-0000-0000-0000-000000000001",
  "store_code": "KSN-ABAY",
  "timestamp": "2026-11-07T10:45:00+05:00",
  "items": [
    {
      "product_external_1c_id": "b2000000-0000-0000-0000-000000000101",
      "sku": "2200145",
      "unit_type": "weighted",
      "price": 890.00,
      "old_price": 1090.00,
      "promo_badge": "Товар дня -18%",
      "stock_quantity": 64.500,
      "is_available": true
    },
    {
      "product_external_1c_id": "b2000000-0000-0000-0000-000000000103",
      "sku": "4870012",
      "unit_type": "piece",
      "price": 545.00,
      "old_price": 620.00,
      "promo_badge": "Акция",
      "stock_quantity": 140.000,
      "is_available": true
    }
  ]
}
```

---

## 2. Парсинг весового штрихкода на ТСД сборщика (`22XXXXXWWWWWC`)

В супермаркетах «Азия» весы в отделах «Овощи и фрукты», «Мясо/Птица» и «Собственная кулинария» печатают этикетку стандарта **EAN-13 с весовым префиксом `22`**:

- `22` — весовой префикс внутренней нумерации сети;
- `XXXXX` (символы 3–7) — 5-значный PLU / код номенклатуры в 1С (например, `00145` для яблок Апорт, артикул `2200145`);
- `WWWWW` (символы 8–12) — вес в граммах (например, `01045` = `1 045 г` = `1.045 кг`);
- `C` (символ 13) — контрольный разряд EAN-13.

**Эндпоинт:** `POST /api/picker/parse-barcode`

### Запрос от ТСД сборщика

```json
{
  "order_number": "AZ-20261107-0481",
  "barcode": "2200145010459"
}
```

### Ответ сервера

```json
{
  "isValid": true,
  "barcode": "2200145010459",
  "prefix": "22",
  "skuLookup": "2200145",
  "itemCode": "00145",
  "weightGrams": 1045,
  "weightKg": 1.045
}
```

---

## 3. Выгрузка заказа и фактического веса обратно в 1С:Предприятие

После перевода сборщиком заказа в статус `picked` («Собран»), бэкенд пересчитывает `actual_items_total` и `final_payable_amount` и отправляет документ «Заказ покупателя» в 1С:

```json
{
  "order_number": "AZ-20261107-0481",
  "store_code": "KSN-ABAY",
  "fulfillment_type": "delivery",
  "customer": {
    "phone": "+77772415589",
    "loyalty_card_number": "2900451088214"
  },
  "financials": {
    "estimated_items_total": 3925.00,
    "actual_items_total": 4043.00,
    "delivery_fee": 0.00,
    "bonus_spent": 300.00,
    "final_payable_amount": 3743.00,
    "payment_method": "kaspi_pay"
  },
  "items": [
    {
      "sku": "2200145",
      "unit_type": "weighted",
      "unit_price": 890.00,
      "ordered_quantity": 1.000,
      "actual_quantity": 1.045,
      "actual_line_total": 930.00
    },
    {
      "sku": "2200289",
      "unit_type": "weighted",
      "unit_price": 3890.00,
      "ordered_quantity": 0.500,
      "actual_quantity": 0.520,
      "actual_line_total": 2023.00
    },
    {
      "sku": "4870012",
      "unit_type": "piece",
      "unit_price": 545.00,
      "ordered_quantity": 2.000,
      "actual_quantity": 2.000,
      "actual_line_total": 1090.00
    }
  ]
}
```

---

## 4. Выставление удаленного счета в Kaspi Pay после взвешивания

**Эндпоинт:** `POST /api/payments/kaspi/create-invoice`

Когда сборщик завершил комплектацию и известен точный вес до грамма, покупателю в приложение **Kaspi.kz** по номеру телефона (`+77772415589`) уходит Push-счет на точную сумму `3 743 ₸` (либо генерируется динамический Kaspi QR для экрана курьера / стойки самовывоза).
