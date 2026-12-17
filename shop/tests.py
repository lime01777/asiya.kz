from decimal import Decimal
from django.test import TestCase
from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from rest_framework.test import APIClient
from rest_framework import status
from rest_framework.authtoken.models import Token

from shop.models import Category, Product, Store, StoreStock, Order, OrderItem
from users.models import CustomerProfile

User = get_user_model()


class ManagerAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()

        # Обычный клиент (не персонал)
        self.regular_user = User.objects.create_user(
            username='client_olga',
            password='Password123!',
            first_name='Ольга'
        )
        self.regular_token = Token.objects.create(user=self.regular_user)

        # Менеджер (в группе 'Managers', не staff)
        self.manager_group, _ = Group.objects.get_or_create(name='Managers')
        self.manager_user = User.objects.create_user(
            username='manager_alex',
            password='Password123!',
            first_name='Алексей',
            last_name='Иванов'
        )
        self.manager_user.groups.add(self.manager_group)
        self.manager_token = Token.objects.create(user=self.manager_user)

        # Администратор (is_staff=True)
        self.admin_user = User.objects.create_user(
            username='admin_boss',
            password='Password123!',
            is_staff=True
        )
        self.admin_token = Token.objects.create(user=self.admin_user)

        # Категория, товар, филиал
        self.store = Store.objects.create(name='Азия Центр', address='ул. Абая, 45')
        self.category = Category.objects.create(name='Молочные продукты', slug='molochnye-produkty')
        self.product = Product.objects.create(
            name='Молоко 3.2%',
            sku='AZ-MLK-001',
            category=self.category,
            is_weight=False
        )

        # Создаем тестовые заказы с разным временем и статусами
        self.order1 = Order.objects.create(
            user=self.regular_user,
            store=self.store,
            total_amount=Decimal('1000.00'),
            client_name='Ольга',
            client_phone='+77771234567',
            delivery_address='ул. Гоголя, 10',
            status='new'
        )
        OrderItem.objects.create(
            order=self.order1,
            product=self.product,
            quantity=Decimal('2.000'),
            price_at_moment=Decimal('500.00')
        )

        self.order2 = Order.objects.create(
            user=self.regular_user,
            store=self.store,
            total_amount=Decimal('2000.00'),
            client_name='Ольга',
            client_phone='+77771234567',
            delivery_address='ул. Гоголя, 10',
            status='assembling'
        )

        self.order_delivered = Order.objects.create(
            user=self.regular_user,
            store=self.store,
            total_amount=Decimal('3000.00'),
            client_name='Ольга',
            client_phone='+77771234567',
            delivery_address='ул. Гоголя, 10',
            status='delivered'
        )

    def test_permission_restrictions(self):
        """Проверка ограничений доступа: анонимы и обычные клиенты блокируются"""
        # Анонимный запрос -> 401/403
        res_anon = self.client.get('/api/manager/orders/')
        self.assertIn(res_anon.status_code, [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN])

        # Обычный покупатель -> 403 Forbidden
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.regular_token.key}')
        res_client = self.client.get('/api/manager/orders/')
        self.assertEqual(res_client.status_code, status.HTTP_403_FORBIDDEN)

        # Менеджер из группы 'Managers' -> 200 OK
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.manager_token.key}')
        res_mgr = self.client.get('/api/manager/orders/')
        self.assertEqual(res_mgr.status_code, status.HTTP_200_OK)

        # Администратор (is_staff) -> 200 OK
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.admin_token.key}')
        res_admin = self.client.get('/api/manager/orders/')
        self.assertEqual(res_admin.status_code, status.HTTP_200_OK)

    def test_get_orders_list_active_and_sorting(self):
        """GET /api/manager/orders/ — активные заказы, сортировка от старых к новым"""
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.manager_token.key}')
        res = self.client.get('/api/manager/orders/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)

        # По умолчанию возвращаются только активные заказы (order1 'new', order2 'assembling'), order_delivered исключен
        order_ids = [o['id'] for o in res.data['results']] if 'results' in res.data else [o['id'] for o in res.data]
        self.assertIn(self.order1.id, order_ids)
        self.assertIn(self.order2.id, order_ids)
        self.assertNotIn(self.order_delivered.id, order_ids)

        # Сортировка: сначала старые (order1 создан раньше order2)
        self.assertEqual(order_ids[0], self.order1.id)

    def test_get_orders_list_filtering(self):
        """GET /api/manager/orders/?status=assembling — фильтрация через django-filter"""
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.manager_token.key}')
        res = self.client.get('/api/manager/orders/?status=assembling')
        self.assertEqual(res.status_code, status.HTTP_200_OK)

        orders = res.data['results'] if 'results' in res.data else res.data
        self.assertEqual(len(orders), 1)
        self.assertEqual(orders[0]['id'], self.order2.id)
        self.assertEqual(orders[0]['status'], 'assembling')

    def test_get_order_detail(self):
        """GET /api/manager/orders/{id}/ — деталка со списком OrderItem"""
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.manager_token.key}')
        res = self.client.get(f'/api/manager/orders/{self.order1.id}/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['id'], self.order1.id)
        self.assertEqual(res.data['client_name'], 'Ольга')
        self.assertEqual(len(res.data['items']), 1)
        self.assertEqual(res.data['items'][0]['product']['name'], 'Молоко 3.2%')

    def test_patch_order_status(self):
        """PATCH /api/manager/orders/{id}/status/ — смена статуса заказа"""
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.manager_token.key}')

        # 1. Успешный перевод в 'assembling'
        res = self.client.patch(
            f'/api/manager/orders/{self.order1.id}/status/',
            {'status': 'assembling'},
            format='json'
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['status'], 'assembling')

        self.order1.refresh_from_db()
        self.assertEqual(self.order1.status, 'assembling')

        # 2. Недопустимый статус -> 400 Bad Request
        res_invalid = self.client.patch(
            f'/api/manager/orders/{self.order1.id}/status/',
            {'status': 'non_existent_status'},
            format='json'
        )
        self.assertEqual(res_invalid.status_code, status.HTTP_400_BAD_REQUEST)

    def test_post_order_assign(self):
        """POST /api/manager/orders/{id}/assign/ — взять заказ в работу текущим менеджером"""
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.manager_token.key}')

        self.assertIsNone(self.order1.manager)
        self.assertEqual(self.order1.status, 'new')

        res = self.client.post(f'/api/manager/orders/{self.order1.id}/assign/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['manager_id'], self.manager_user.id)
        self.assertEqual(res.data['status'], 'accepted')

        self.order1.refresh_from_db()
        self.assertEqual(self.order1.manager, self.manager_user)
        self.assertEqual(self.order1.status, 'accepted')


class ProductFilterTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.store1 = Store.objects.create(name='Азия Сити-Центр', address='ул. Тауелсиздик, 114')
        self.store2 = Store.objects.create(name='Азия Западный', address='ул. Маяковского, 105')

        self.cat_produce = Category.objects.create(name='Овощи и фрукты', slug='produce')
        self.cat_bakery = Category.objects.create(name='Свежая выпечка', slug='bakery')

        # Товар 1: Томаты (весовой, в наличии, со скидкой)
        self.product_tomato = Product.objects.create(
            name='Томаты на ветке',
            sku='AZ-PRD-004',
            barcode='200000000004',
            is_weight=True,
            category=self.cat_produce,
        )
        StoreStock.objects.create(
            store=self.store1,
            product=self.product_tomato,
            price=Decimal('950.00'),
            old_price=Decimal('1150.00'),
            stock=Decimal('25.500'),
        )

        # Товар 2: Яблоки (весовой, без скидки, нет в наличии в store1)
        self.product_apple = Product.objects.create(
            name='Яблоки Апорт',
            sku='AZ-PRD-002',
            barcode='200000000002',
            is_weight=True,
            category=self.cat_produce,
        )
        StoreStock.objects.create(
            store=self.store1,
            product=self.product_apple,
            price=Decimal('750.00'),
            old_price=None,
            stock=Decimal('0.000'),
        )

        # Товар 3: Хлеб Бородинский (штучный, в наличии, недорогой)
        self.product_bread = Product.objects.create(
            name='Хлеб Бородинский',
            sku='AZ-BAK-001',
            barcode='200000000010',
            is_weight=False,
            category=self.cat_bakery,
        )
        StoreStock.objects.create(
            store=self.store1,
            product=self.product_bread,
            price=Decimal('250.00'),
            old_price=None,
            stock=Decimal('50.000'),
        )

    def test_filter_by_category_slug_and_id(self):
        """Фильтрация по slug и ID категории"""
        # По slug
        res = self.client.get('/api/products/', {'category': 'produce'})
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        ids = [p['id'] for p in res.data['results']]
        self.assertIn(self.product_tomato.id, ids)
        self.assertIn(self.product_apple.id, ids)
        self.assertNotIn(self.product_bread.id, ids)

        # По ID
        res_id = self.client.get('/api/products/', {'category': str(self.cat_bakery.id)})
        self.assertEqual(res_id.status_code, status.HTTP_200_OK)
        ids_id = [p['id'] for p in res_id.data['results']]
        self.assertEqual(ids_id, [self.product_bread.id])

    def test_filter_by_price_range(self):
        """Фильтрация по min_price и max_price"""
        # Цена от 700 до 1000 ₸ в store1
        res = self.client.get('/api/products/', {
            'store_id': self.store1.id,
            'min_price': '700',
            'max_price': '1000'
        })
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        ids = [p['id'] for p in res.data['results']]
        self.assertIn(self.product_tomato.id, ids) # 950
        self.assertIn(self.product_apple.id, ids)  # 750
        self.assertNotIn(self.product_bread.id, ids) # 250

    def test_filter_by_is_weight(self):
        """Фильтрация по типу фасовки (весовой/штучный)"""
        # Весовые
        res_weight = self.client.get('/api/products/', {'is_weight': 'true'})
        self.assertEqual(res_weight.status_code, status.HTTP_200_OK)
        ids_weight = [p['id'] for p in res_weight.data['results']]
        self.assertIn(self.product_tomato.id, ids_weight)
        self.assertIn(self.product_apple.id, ids_weight)
        self.assertNotIn(self.product_bread.id, ids_weight)

        # Штучные
        res_piece = self.client.get('/api/products/', {'is_weight': 'false'})
        self.assertEqual(res_piece.status_code, status.HTTP_200_OK)
        ids_piece = [p['id'] for p in res_piece.data['results']]
        self.assertIn(self.product_bread.id, ids_piece)
        self.assertNotIn(self.product_tomato.id, ids_piece)

    def test_filter_by_in_stock(self):
        """Фильтрация по наличию на складе (stock > 0)"""
        res = self.client.get('/api/products/', {
            'store_id': self.store1.id,
            'in_stock': 'true'
        })
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        ids = [p['id'] for p in res.data['results']]
        self.assertIn(self.product_tomato.id, ids) # stock = 25.5
        self.assertIn(self.product_bread.id, ids)  # stock = 50.0
        self.assertNotIn(self.product_apple.id, ids) # stock = 0

    def test_filter_by_has_discount(self):
        """Фильтрация по скидке (has_discount: old_price > price)"""
        res = self.client.get('/api/products/', {
            'store_id': self.store1.id,
            'has_discount': 'true'
        })
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        ids = [p['id'] for p in res.data['results']]
        self.assertEqual(ids, [self.product_tomato.id])
        self.assertTrue(res.data['results'][0]['has_discount'])
        self.assertEqual(float(res.data['results'][0]['old_price']), 1150.00)

    def test_product_viewset_endpoint(self):
        """Проверка работы ProductViewSet через router /api/catalog/products/"""
        res = self.client.get('/api/catalog/products/', {
            'store_id': self.store1.id,
            'category': 'produce',
            'has_discount': 'true'
        })
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        ids = [p['id'] for p in res.data['results']]
        self.assertEqual(ids, [self.product_tomato.id])
