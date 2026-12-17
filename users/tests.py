from decimal import Decimal
from django.test import TestCase
from django.contrib.auth import get_user_model
from django.db import IntegrityError
from rest_framework.test import APIClient
from rest_framework import status
from rest_framework.authtoken.models import Token

from shop.models import Category, Product, Store, StoreStock, Order
from users.models import CustomerProfile, Favorite

User = get_user_model()


class UsersAndBonusesTests(TestCase):
    def setUp(self):
        self.client = APIClient()

        # Создаем тестового пользователя
        self.user = User.objects.create_user(
            username='testuser_777',
            password='OldPassword123!',
            first_name='Асет',
            email='aset@example.kz'
        )
        self.profile = CustomerProfile.objects.get(user=self.user)
        self.profile.phone_number = '+77771234567'
        self.profile.bonus_balance = Decimal('100.00')
        self.profile.save()

        self.token = Token.objects.create(user=self.user)

        # Категория и товар
        self.category = Category.objects.create(name='Овощи и фрукты', slug='ovoshchi-i-frukty')
        self.product1 = Product.objects.create(
            name='Яблоки Гала',
            sku='AZ-APL-001',
            category=self.category,
            is_weight=True
        )
        self.product2 = Product.objects.create(
            name='Бананы Эквадор',
            sku='AZ-BAN-001',
            category=self.category,
            is_weight=True
        )

        # Филиал и остатки
        self.store = Store.objects.create(name='Азия Экспресс', address='ул. Майлина, 21')
        StoreStock.objects.create(store=self.store, product=self.product1, price=Decimal('750.00'), stock=Decimal('50.0'))
        StoreStock.objects.create(store=self.store, product=self.product2, price=Decimal('900.00'), stock=Decimal('40.0'))

    def test_customer_profile_model(self):
        """1. Проверка модели CustomerProfile"""
        self.assertEqual(self.profile.user, self.user)
        self.assertEqual(self.profile.phone_number, '+77771234567')
        self.assertEqual(self.profile.bonus_balance, Decimal('100.00'))

        # Новый пользователь получает дефолтный баланс 0
        new_user = User.objects.create_user(username='newbie', password='Password123!')
        new_profile = CustomerProfile.objects.get(user=new_user)
        self.assertEqual(new_profile.bonus_balance, Decimal('0.00'))

    def test_favorite_model_unique_together(self):
        """2. Проверка модели Favorite и уникальности (user, product)"""
        fav = Favorite.objects.create(user=self.user, product=self.product1)
        self.assertIsNotNone(fav.created_at)

        # Повторное добавление должно вызвать IntegrityError
        with self.assertRaises(IntegrityError):
            Favorite.objects.create(user=self.user, product=self.product1)

    def test_get_user_profile(self):
        """3. GET /api/users/profile/"""
        # Без авторизации -> 401/403
        res_unauth = self.client.get('/api/users/profile/')
        self.assertIn(res_unauth.status_code, [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN])

        # С токеном авторизации
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token.key}')
        res = self.client.get('/api/users/profile/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['username'], 'testuser_777')
        self.assertEqual(res.data['name'], 'Асет')
        self.assertEqual(res.data['phone_number'], '+77771234567')
        self.assertEqual(res.data['bonus_balance'], '100.00')

    def test_patch_user_profile(self):
        """3. PATCH /api/users/profile/"""
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token.key}')
        res = self.client.patch('/api/users/profile/', {
            'name': 'Асет Сериков',
            'phone_number': '+77019998877',
            'email': 'new_aset@example.kz'
        }, format='json')

        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['name'], 'Асет Сериков')
        self.assertEqual(res.data['phone_number'], '+77019998877')
        self.assertEqual(res.data['email'], 'new_aset@example.kz')

        self.user.refresh_from_db()
        self.profile.refresh_from_db()
        self.assertEqual(self.user.first_name, 'Асет Сериков')
        self.assertEqual(self.profile.phone_number, '+77019998877')

    def test_change_password(self):
        """3. POST /api/users/change-password/"""
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token.key}')

        # 1. Неверный старый пароль
        res_wrong = self.client.post('/api/users/change-password/', {
            'old_password': 'WrongPassword123!',
            'new_password': 'BrandNewPassword2026!'
        }, format='json')
        self.assertEqual(res_wrong.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('old_password', res_wrong.data)

        # 2. Успешная смена пароля
        res_ok = self.client.post('/api/users/change-password/', {
            'old_password': 'OldPassword123!',
            'new_password': 'BrandNewPassword2026!'
        }, format='json')
        self.assertEqual(res_ok.status_code, status.HTTP_200_OK)
        self.assertTrue(res_ok.data['success'])

        # Проверяем новый пароль
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password('BrandNewPassword2026!'))

    def test_favorites_api(self):
        """4. API Избранного: GET /api/favorites/ и POST /api/favorites/{id}/toggle/"""
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token.key}')

        # Изначально список пуст
        res_list = self.client.get('/api/favorites/')
        self.assertEqual(res_list.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res_list.data), 0)

        # Toggle 1: Добавляем product1
        res_toggle_add = self.client.post(f'/api/favorites/{self.product1.id}/toggle/')
        self.assertEqual(res_toggle_add.status_code, status.HTTP_200_OK)
        self.assertTrue(res_toggle_add.data['is_favorite'])
        self.assertEqual(Favorite.objects.filter(user=self.user).count(), 1)

        # Теперь в списке 1 товар
        res_list2 = self.client.get('/api/favorites/')
        self.assertEqual(len(res_list2.data), 1)
        self.assertEqual(res_list2.data[0]['product_id'], self.product1.id)

        # Toggle 2: Удаляем product1
        res_toggle_remove = self.client.post(f'/api/favorites/{self.product1.id}/toggle/')
        self.assertEqual(res_toggle_remove.status_code, status.HTTP_200_OK)
        self.assertFalse(res_toggle_remove.data['is_favorite'])
        self.assertEqual(Favorite.objects.filter(user=self.user).count(), 0)

    def test_order_bonus_accrual_on_delivered(self):
        """5. Начисление 2% бонусов при смене статуса заказа на 'delivered'"""
        initial_balance = self.profile.bonus_balance  # 100.00
        order_total = Decimal('10000.00')

        order = Order.objects.create(
            user=self.user,
            store=self.store,
            total_amount=order_total,
            client_name='Асет',
            client_phone='+77771234567',
            delivery_address='Костанай, ул. Майлина, 21',
            status='paid'
        )

        self.assertEqual(order.applied_bonuses, Decimal('0.00'))
        self.assertEqual(order.accrued_bonuses, Decimal('0.00'))

        # Переводим статус в 'delivered'
        order.status = 'delivered'
        order.save()

        order.refresh_from_db()
        self.profile.refresh_from_db()

        # 2% от 10000 = 200.00 бонусов
        expected_bonus = Decimal('200.00')
        self.assertEqual(order.accrued_bonuses, expected_bonus)
        self.assertEqual(self.profile.bonus_balance, initial_balance + expected_bonus)

        # Повторное сохранение не должно начислять бонусы второй раз
        order.save()
        self.profile.refresh_from_db()
        self.assertEqual(self.profile.bonus_balance, initial_balance + expected_bonus)
