from decimal import Decimal
import random
from django.core.management.base import BaseCommand
from django.db import transaction
from shop.models import Category, Product, Store, StoreStock, Cart, CartItem, Order, OrderItem


class Command(BaseCommand):
    help = 'Заполняет базу данных реалистичными демо-данными сети супермаркетов «Азия» в г. Костанай'

    @transaction.atomic
    def handle(self, *args, **options):
        self.stdout.write(self.style.WARNING('Очистка существующих данных...'))
        OrderItem.objects.all().delete()
        Order.objects.all().delete()
        CartItem.objects.all().delete()
        Cart.objects.all().delete()
        StoreStock.objects.all().delete()
        Product.objects.all().delete()
        Category.objects.all().delete()
        Store.objects.all().delete()

        # 1. Создание 6 филиалов в Костанае
        self.stdout.write('Создание 6 филиалов в г. Костанай...')
        stores_data = [
            {
                'name': 'Супермаркет «Азия» — ЖК «Жана Кала»',
                'address': 'г. Костанай, пр. Абая, 111',
                'phone': '+7 (7142) 54-12-80',
                'is_active': True,
            },
            {
                'name': 'ТД «Азия» — 9-й микрорайон',
                'address': 'г. Костанай, 9-й микрорайон, д. 6',
                'phone': '+7 (7142) 22-16-03',
                'is_active': True,
            },
            {
                'name': 'Супермаркет «Азия Экспресс» — Вокзал',
                'address': 'г. Костанай, ул. Б. Майлина, 21',
                'phone': '+7 (7142) 53-52-48',
                'is_active': True,
            },
            {
                'name': 'ТД «Азия» — Центр (Сити-Центр)',
                'address': 'г. Костанай, ул. Алтынсарина, 134А',
                'phone': '+7 (7142) 53-37-23',
                'is_active': True,
            },
            {
                'name': 'ТД «Азия» — мкр Западный / КЖБИ',
                'address': 'г. Костанай, ул. Чернышевского, 68Б',
                'phone': '+7 (7142) 39-03-66',
                'is_active': True,
            },
            {
                'name': 'Супермаркет «Азия» — Складская',
                'address': 'г. Костанай, ул. Рабочая, 169А',
                'phone': '+7 (777) 241-62-88',
                'is_active': True,
            },
        ]
        stores = [Store.objects.create(**st) for st in stores_data]
        self.stdout.write(self.style.SUCCESS(f'✓ Создано филиалов: {len(stores)}'))

        # 2. Создание категорий
        self.stdout.write('Создание категорий товаров...')
        categories_data = [
            {'name': 'Собственная пекарня и сдоба', 'slug': 'bakery'},
            {'name': 'Молочные продукты и сыры', 'slug': 'dairy'},
            {'name': 'Фрукты, овощи и зелень', 'slug': 'produce'},
            {'name': 'Мясо, птица и гастрономия', 'slug': 'meat'},
            {'name': 'Бакалея и крупы', 'slug': 'grocery'},
            {'name': 'Напитки, соки и воды', 'slug': 'beverages'},
        ]
        categories = {}
        for cat_info in categories_data:
            cat = Category.objects.create(name=cat_info['name'], slug=cat_info['slug'])
            categories[cat_info['slug']] = cat
        self.stdout.write(self.style.SUCCESS(f'✓ Создано категорий: {len(categories)}'))

        # 3. Список 22 реалистичных товаров супермаркета
        products_data = [
            # Пекарня (штучные и весовые)
            {
                'name': 'Фирменный формовой хлеб из печи «Азия», 600 г',
                'sku': 'AZ-BAK-001',
                'barcode': '4870001010012',
                'description': 'Горячий белый формовой хлеб с хрустящей корочкой. Выпекается каждые 2 часа.',
                'is_weight': False,
                'category': categories['bakery'],
                'base_price': 295,
            },
            {
                'name': 'Багет французский хрустящий, 300 г',
                'sku': 'AZ-BAK-002',
                'barcode': '4870001010029',
                'description': 'Классический багет по оригинальному немецкому рецепту пекарни «Азия».',
                'is_weight': False,
                'category': categories['bakery'],
                'base_price': 380,
            },
            {
                'name': 'Рулет сдобный маковый домашний (Пекарня «Азия»)',
                'sku': 'AZ-BAK-003',
                'barcode': '2200145000000',
                'description': 'Сдобный рулет с богатой маковой начинкой. Весовой товар.',
                'is_weight': True,
                'category': categories['bakery'],
                'base_price': 2190,
            },
            {
                'name': 'Самса слоеная с рубленой говядиной, 130 г',
                'sku': 'AZ-BAK-004',
                'barcode': '4870001010043',
                'description': 'Хрустящее слоеное тесто, начинка из фермерской говядины и лука.',
                'is_weight': False,
                'category': categories['bakery'],
                'base_price': 420,
            },

            # Молочные продукты
            {
                'name': 'Молоко «ДЕП» пастеризованное 3,2%, 1 л',
                'sku': 'AZ-DRY-001',
                'barcode': '4870144001015',
                'description': 'Натуральное костанайское молоко завода «ДЕП» высшего сорта.',
                'is_weight': False,
                'category': categories['dairy'],
                'base_price': 485,
            },
            {
                'name': 'Кефир «ДЕП» 2,5%, 1 л',
                'sku': 'AZ-DRY-002',
                'barcode': '4870144001022',
                'description': 'Живой костанайский кефир на кефирных грибках.',
                'is_weight': False,
                'category': categories['dairy'],
                'base_price': 490,
            },
            {
                'name': 'Сметана «Село Лесное» 20%, 380 г',
                'sku': 'AZ-DRY-003',
                'barcode': '4870231002018',
                'description': 'Густая фермерская сметана Костанайского молзавода «Новый День».',
                'is_weight': False,
                'category': categories['dairy'],
                'base_price': 690,
            },
            {
                'name': 'Масло сливочное крестьянское «Село Лесное» 72,5%, 180 г',
                'sku': 'AZ-DRY-004',
                'barcode': '4870231002025',
                'description': 'Натуральное сливочное масло из отборных сливок.',
                'is_weight': False,
                'category': categories['dairy'],
                'base_price': 980,
            },
            {
                'name': 'Творог зерненый «ДЕП» 5% (весовой)',
                'sku': 'AZ-DRY-005',
                'barcode': '2200234000000',
                'description': 'Свежий рассыпчатый творог для сырников и завтраков.',
                'is_weight': True,
                'category': categories['dairy'],
                'base_price': 1750,
            },

            # Фрукты и овощи (весовые)
            {
                'name': 'Бананы Эквадор Extra (весовые)',
                'sku': 'AZ-PRD-001',
                'barcode': '2200301000000',
                'description': 'Сладкие спелые бананы сорта Кавендиш.',
                'is_weight': True,
                'category': categories['produce'],
                'base_price': 890,
            },
            {
                'name': 'Яблоки Алматинский Апорт (весовые)',
                'sku': 'AZ-PRD-002',
                'barcode': '2200302000000',
                'description': 'Сочные сладкие яблоки отечественных садов.',
                'is_weight': True,
                'category': categories['produce'],
                'base_price': 650,
            },
            {
                'name': 'Картофель костанайский отборный (СЗПТ / весовой)',
                'sku': 'AZ-PRD-003',
                'barcode': '2200303000000',
                'description': 'Мытый местный картофель отличной разваристости из стабфонда СПК «Тобол».',
                'is_weight': True,
                'category': categories['produce'],
                'base_price': 185,
            },
            {
                'name': 'Томаты грунтовые розовые (весовые)',
                'sku': 'AZ-PRD-004',
                'barcode': '2200304000000',
                'description': 'Ароматные сладкие розовые помидоры для салатов.',
                'is_weight': True,
                'category': categories['produce'],
                'base_price': 1290,
            },
            {
                'name': 'Огурцы пупырчатые тепличные (весовые)',
                'sku': 'AZ-PRD-005',
                'barcode': '2200305000000',
                'description': 'Свежие хрустящие огурчики.',
                'is_weight': True,
                'category': categories['produce'],
                'base_price': 980,
            },

            # Мясо и птица
            {
                'name': 'Говядина мякоть (охлажденная, весовая, Костанай)',
                'sku': 'AZ-MET-001',
                'barcode': '2200401000000',
                'description': 'Охлажденная говядина первой категории от костанайских фермерских хозяйств.',
                'is_weight': True,
                'category': categories['meat'],
                'base_price': 3450,
            },
            {
                'name': 'Филе куриной грудки охлажденное «Курочка Ряба» (весовое)',
                'sku': 'AZ-MET-002',
                'barcode': '2200402000000',
                'description': 'Диетическое белое мясо цыплят-бройлеров.',
                'is_weight': True,
                'category': categories['meat'],
                'base_price': 2390,
            },
            {
                'name': 'Пельмени ручной лепки «Домашние» (цех кулинарии «Азия»)',
                'sku': 'AZ-MET-003',
                'barcode': '4870001020011',
                'description': 'Фарш: отборная говядина 70%, лук, специи, тонкое тесто.',
                'is_weight': False,
                'category': categories['meat'],
                'base_price': 2450,
            },

            # Бакалея
            {
                'name': 'Мука пшеничная высший сорт «Корона» (Костанай), 2 кг',
                'sku': 'AZ-GRO-001',
                'barcode': '4870054001012',
                'description': 'Легендарная костанайская мука мукомольного комбината «Корона».',
                'is_weight': False,
                'category': categories['grocery'],
                'base_price': 890,
            },
            {
                'name': 'Крупа гречневая «Корона» ядрица, 800 г',
                'sku': 'AZ-GRO-002',
                'barcode': '4870054001029',
                'description': 'Отборная калиброванная гречневая крупа быстроразваривающаяся.',
                'is_weight': False,
                'category': categories['grocery'],
                'base_price': 540,
            },
            {
                'name': 'Масло подсолнечное рафинированное «Шедевр», 1 л',
                'sku': 'AZ-GRO-003',
                'barcode': '4870023001013',
                'description': 'Вымороженное дезодорированное растительное масло.',
                'is_weight': False,
                'category': categories['grocery'],
                'base_price': 820,
            },

            # Напитки
            {
                'name': 'Чай гранулированный кенийский «Ассам» Костанай, 250 г',
                'sku': 'AZ-BEV-001',
                'barcode': '4870189001019',
                'description': 'Крепкий терпкий чай с насыщенным янтарным настоем под молоко.',
                'is_weight': False,
                'category': categories['beverages'],
                'base_price': 1350,
            },
            {
                'name': 'Вода минеральная природная «TASSAY» негаз., 1.5 л',
                'sku': 'AZ-BEV-002',
                'barcode': '4870155001011',
                'description': 'Питьевая артезианская вода глубинного залегания.',
                'is_weight': False,
                'category': categories['beverages'],
                'base_price': 270,
            },
        ]

        products = []
        for p_info in products_data:
            base_price = p_info.pop('base_price')
            product = Product.objects.create(**p_info)
            product._base_price = base_price
            products.append(product)

        self.stdout.write(self.style.SUCCESS(f'✓ Создано товаров: {len(products)}'))

        # 4. Генерация StoreStock для каждого товара во всех 6 филиалах
        self.stdout.write('Генерация цен и остатков по филиалам (StoreStock)...')
        stocks_created = 0
        for prod in products:
            base = prod._base_price
            for st in stores:
                # Небольшое реалистичное отклонение цены по филиалам (-3% .. +5%) округленное до 5-10 тенге
                price_multiplier = random.uniform(0.97, 1.05)
                store_price = Decimal(str(round(base * price_multiplier / 5) * 5))

                # Остаток от 0 до 100 (с вероятностью 5% товар временно отсутствует = 0)
                if random.random() < 0.05:
                    stock_qty = Decimal('0.000')
                else:
                    if prod.is_weight:
                        # Весовой товар: плавающая точка (например 14.350 кг)
                        raw_stock = random.uniform(5.0, 95.0)
                        stock_qty = Decimal(f'{raw_stock:.3f}')
                    else:
                        # Штучный товар: целое число штук
                        stock_qty = Decimal(str(random.randint(4, 95)))

                StoreStock.objects.create(
                    store=st,
                    product=prod,
                    price=store_price,
                    stock=stock_qty,
                )
                stocks_created += 1

        self.stdout.write(self.style.SUCCESS(
            f'🎉 Демо-данные успешно загружены!\n'
            f'• Филиалов: {len(stores)}\n'
            f'• Категорий: {len(categories)}\n'
            f'• Товаров: {len(products)}\n'
            f'• Записей остатков StoreStock: {stocks_created}'
        ))
