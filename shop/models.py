import io
import os
from decimal import Decimal, ROUND_HALF_UP
from PIL import Image as PILImage
from django.conf import settings
from django.core.files.base import ContentFile
from django.core.validators import MinValueValidator, MaxValueValidator
from django.db import models
from django.utils import timezone


class Category(models.Model):
    """Категории товаров (поддержка иерархии через parent)"""
    name = models.CharField('Название', max_length=255)
    slug = models.SlugField('Slug (URL)', max_length=255, unique=True)
    parent = models.ForeignKey(
        'self',
        on_delete=models.CASCADE,
        related_name='children',
        blank=True,
        null=True,
        verbose_name='Родительская категория'
    )

    class Meta:
        verbose_name = 'Категория'
        verbose_name_plural = 'Категории'
        ordering = ['name']

    def __str__(self):
        if self.parent:
            return f'{self.parent.name} -> {self.name}'
        return self.name


class Store(models.Model):
    """Филиалы супермаркетов «Азия»"""
    name = models.CharField('Название филиала', max_length=255)
    address = models.CharField('Адрес', max_length=255)
    phone = models.CharField('Телефон', max_length=100, blank=True)
    is_active = models.BooleanField('Активен', default=True)

    class Meta:
        verbose_name = 'Филиал'
        verbose_name_plural = 'Филиалы'
        ordering = ['name']

    def __str__(self):
        return f'{self.name} ({self.address})'


class Product(models.Model):
    """Номенклатура товаров"""
    name = models.CharField('Название товара', max_length=255)
    sku = models.CharField('Артикул / Код товара (SKU)', max_length=64, unique=True)
    barcode = models.CharField('Штрихкод', max_length=64, blank=True, db_index=True)
    description = models.TextField('Описание', blank=True)
    image = models.ImageField('Изображение', upload_to='products/', blank=True, null=True)
    is_weight = models.BooleanField(
        'Весовой товар',
        default=False,
        help_text='Если включено: товар весовой (цена за кг, учет в граммах), иначе — штучный'
    )
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name='products',
        verbose_name='Категория'
    )

    class Meta:
        verbose_name = 'Товар'
        verbose_name_plural = 'Товары'
        ordering = ['name']

    def __str__(self):
        unit = 'кг' if self.is_weight else 'шт'
        return f'{self.name} [{self.sku}] ({unit})'

    def save(self, *args, **kwargs):
        """
        Автоматическая оптимизация изображений товаров перед сохранением:
        - Конвертация в формат WebP
        - Качество сжатия 80%
        - Максимальное разрешение 1200x1200px с сохранением пропорций
        """
        if self.image:
            is_new_image = False
            if not self.pk:
                is_new_image = True
            else:
                try:
                    orig = Product.objects.filter(pk=self.pk).values('image').first()
                    if not orig or orig['image'] != self.image.name:
                        is_new_image = True
                except Exception:
                    is_new_image = True

            if is_new_image:
                try:
                    self.image.open()
                    img = PILImage.open(self.image)

                    # Конвертируем изображение в подходящую модель цвета
                    if img.mode in ('RGBA', 'LA') or (img.mode == 'P' and 'transparency' in img.info):
                        img = img.convert('RGBA')
                    elif img.mode != 'RGB':
                        img = img.convert('RGB')

                    # Максимальный размер 1200x1200px
                    img.thumbnail((1200, 1200), PILImage.Resampling.LANCZOS)

                    output = io.BytesIO()
                    img.save(output, format='WEBP', quality=80, optimize=True)
                    output.seek(0)

                    # Меняем расширение на .webp
                    orig_name = os.path.basename(self.image.name)
                    name_without_ext = os.path.splitext(orig_name)[0]
                    webp_filename = f"{name_without_ext}.webp"

                    self.image.save(webp_filename, ContentFile(output.read()), save=False)
                except Exception:
                    pass

        super().save(*args, **kwargs)


class StoreStock(models.Model):
    """Связующая таблица остатков и цен по филиалам"""
    store = models.ForeignKey(
        Store,
        on_delete=models.CASCADE,
        related_name='stocks',
        verbose_name='Филиал'
    )
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name='stocks',
        verbose_name='Товар'
    )
    price = models.DecimalField(
        'Цена (₸)',
        max_digits=12,
        decimal_places=2,
        help_text='Цена за 1 шт или 1 кг'
    )
    old_price = models.DecimalField(
        'Старая цена (₸)',
        max_digits=12,
        decimal_places=2,
        blank=True,
        null=True,
        help_text='Старая цена до скидки (для отображения акций и фильтрации скидочных товаров)'
    )
    stock = models.DecimalField(
        'Остаток на складе',
        max_digits=12,
        decimal_places=3,
        default=0.000,
        help_text='Поддерживает дробные значения в граммах для весовых товаров (например 12.350 кг)'
    )

    class Meta:
        verbose_name = 'Остаток и цена в филиале'
        verbose_name_plural = 'Остатки и цены по филиалам'
        unique_together = ('store', 'product')
        ordering = ['store', 'product']

    def __str__(self):
        unit = 'кг' if self.product.is_weight else 'шт'
        return f'{self.store.name} — {self.product.name}: {self.price} ₸ ({self.stock} {unit})'


class PromoCode(models.Model):
    """
    Промокоды на скидку для корзины и заказов.
    """
    DISCOUNT_TYPE_CHOICES = [
        ('percent', 'Процент (%)'),
        ('fixed', 'Фиксированная сумма (₸)'),
    ]

    code = models.CharField('Промокод', max_length=50, unique=True, db_index=True)
    discount_type = models.CharField(
        'Тип скидки',
        max_length=20,
        choices=DISCOUNT_TYPE_CHOICES,
        default='percent'
    )
    discount_value = models.DecimalField(
        'Размер скидки',
        max_digits=10,
        decimal_places=2,
        help_text='Процент (например, 10.00 для 10%) или фиксированная сумма в тенге'
    )
    valid_from = models.DateTimeField('Действует с')
    valid_to = models.DateTimeField('Действует до')
    active = models.BooleanField('Активен', default=True, db_index=True)
    max_uses = models.PositiveIntegerField('Максимальное количество использований', default=100)
    current_uses = models.PositiveIntegerField('Использовано раз', default=0)
    created_at = models.DateTimeField('Создан', auto_now_add=True)
    updated_at = models.DateTimeField('Обновлен', auto_now=True)

    class Meta:
        verbose_name = 'Промокод'
        verbose_name_plural = 'Промокоды'
        ordering = ['-created_at']

    def __str__(self):
        val_str = f"{self.discount_value}%" if self.discount_type == 'percent' else f"{self.discount_value} ₸"
        return f"{self.code} ({val_str})"

    def is_valid(self):
        """Проверка валидности промокода на текущий момент"""
        now = timezone.now()
        if not self.active:
            return False, "Промокод не активен"
        if self.valid_from and now < self.valid_from:
            return False, "Срок действия промокода еще не начался"
        if self.valid_to and now > self.valid_to:
            return False, "Срок действия промокода истек"
        if self.max_uses is not None and self.current_uses >= self.max_uses:
            return False, "Лимит использований промокода исчерпан"
        return True, "Промокод действителен"

    def calculate_discount(self, total: Decimal) -> Decimal:
        """Расчет суммы скидки для переданной суммы заказа/корзины"""
        if total <= Decimal('0.00'):
            return Decimal('0.00')
        is_ok, _ = self.is_valid()
        if not is_ok:
            return Decimal('0.00')

        if self.discount_type == 'percent':
            discount = (total * (self.discount_value / Decimal('100.00'))).quantize(Decimal('0.01'))
        else:
            discount = self.discount_value

        return min(total, max(Decimal('0.00'), discount))


class Cart(models.Model):
    """Корзина покупателя (привязана к пользователю или session_key и конкретному филиалу)"""
    session_key = models.CharField('Ключ сессии', max_length=255, blank=True, db_index=True)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='carts',
        blank=True,
        null=True,
        verbose_name='Пользователь'
    )
    store = models.ForeignKey(
        Store,
        on_delete=models.CASCADE,
        related_name='carts',
        verbose_name='Филиал (склад цен и остатков)'
    )
    promo_code = models.ForeignKey(
        PromoCode,
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name='carts',
        verbose_name='Примененный промокод'
    )
    created_at = models.DateTimeField('Создана', auto_now_add=True)
    updated_at = models.DateTimeField('Обновлена', auto_now=True)

    class Meta:
        verbose_name = 'Корзина'
        verbose_name_plural = 'Корзины'
        ordering = ['-updated_at']

    def __str__(self):
        owner = self.user.username if self.user else f'Session {self.session_key[:8]}...'
        return f'Корзина [{owner}] — {self.store.name} ({self.total_price} ₸)'

    @property
    def original_total(self) -> Decimal:
        """Сумма всех позиций корзины без учета промокода с банковским округлением до тиынов"""
        total = Decimal('0.00')
        for item in self.items.all():
            total += item.total_price
        return total.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)

    @property
    def discount_amount(self) -> Decimal:
        """Сумма скидки по промокоду"""
        if self.promo_code:
            disc = self.promo_code.calculate_discount(self.original_total)
            return disc.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
        return Decimal('0.00')

    @property
    def total_price(self) -> Decimal:
        """Итоговая стоимость всей корзины с учетом скидки по промокоду"""
        orig = self.original_total
        disc = self.discount_amount
        return max(Decimal('0.00'), (orig - disc).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP))

    @property
    def total_items_count(self) -> int:
        """Количество уникальных позиций в корзине"""
        return self.items.count()


class CartItem(models.Model):
    """Позиция товара в корзине"""
    cart = models.ForeignKey(
        Cart,
        on_delete=models.CASCADE,
        related_name='items',
        verbose_name='Корзина'
    )
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name='cart_items',
        verbose_name='Товар'
    )
    quantity = models.DecimalField(
        'Количество / Вес',
        max_digits=10,
        decimal_places=3,
        help_text='Поддерживает дробные значения для весовых товаров (например, 1.500 кг) или целые для штучных'
    )
    created_at = models.DateTimeField('Добавлено', auto_now_add=True)
    updated_at = models.DateTimeField('Изменено', auto_now=True)

    class Meta:
        verbose_name = 'Позиция корзины'
        verbose_name_plural = 'Позиции корзины'
        unique_together = ('cart', 'product')
        ordering = ['-created_at']

    def __str__(self):
        unit = 'кг' if self.product.is_weight else 'шт'
        return f'{self.product.name}: {self.quantity} {unit} = {self.total_price} ₸'

    @property
    def unit_price(self) -> Decimal:
        """Актуальная цена за единицу товара в выбранном филиале корзины"""
        stock_entry = StoreStock.objects.filter(store=self.cart.store, product=self.product).first()
        if stock_entry and stock_entry.price is not None:
            return stock_entry.price.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
        return Decimal('0.00')

    @property
    def total_price(self) -> Decimal:
        """Стоимость позиции с учетом цены в конкретном StoreStock и веса без float-погрешностей"""
        return (self.unit_price * self.quantity).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)


class Order(models.Model):
    """Заказ покупателя в сети супермаркетов «Азия»"""

    STATUS_CHOICES = [
        ('new', 'Новый'),
        ('accepted', 'Принят'),
        ('assembling', 'Собирается'),
        ('assembled', 'Собран'),
        ('delivering', 'В пути'),
        ('delivered', 'Выдан/Доставлен'),
        ('canceled', 'Отменен'),
        ('awaiting_payment', 'Ожидает оплаты'),
        ('paid', 'Оплачен'),
    ]

    cart_session = models.CharField('Ключ сессии корзины', max_length=255, blank=True, db_index=True)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name='orders',
        blank=True,
        null=True,
        verbose_name='Пользователь'
    )
    manager = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name='managed_orders',
        blank=True,
        null=True,
        verbose_name='Ответственный менеджер'
    )
    store = models.ForeignKey(
        Store,
        on_delete=models.PROTECT,
        related_name='orders',
        verbose_name='Филиал сборки и отгрузки'
    )
    total_amount = models.DecimalField(
        'Сумма заказа (₸)',
        max_digits=12,
        decimal_places=2,
        default=Decimal('0.00')
    )
    client_name = models.CharField('Имя клиента', max_length=255)
    client_phone = models.CharField('Телефон клиента', max_length=50)
    delivery_address = models.CharField('Адрес доставки', max_length=500)
    applied_bonuses = models.DecimalField(
        'Списано бонусов',
        max_digits=12,
        decimal_places=2,
        default=Decimal('0.00'),
        help_text='Количество бонусов, списанных клиентом при оформлении заказа'
    )
    accrued_bonuses = models.DecimalField(
        'Начислено бонусов',
        max_digits=12,
        decimal_places=2,
        default=Decimal('0.00'),
        help_text='Количество бонусов, начисленных клиенту (2% при переходе в статус «Доставлен»)'
    )
    status = models.CharField(
        'Статус заказа',
        max_length=32,
        choices=STATUS_CHOICES,
        default='new',
        db_index=True
    )
    tracking_url = models.URLField(
        'Ссылка на отслеживание (Яндекс Доставка)',
        max_length=1000,
        blank=True,
        default='',
        help_text='Ссылка Яндекс Такси / Яндекс Доставка для отслеживания курьера клиентом'
    )
    created_at = models.DateTimeField('Дата создания', auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField('Дата обновления', auto_now=True)

    class Meta:
        verbose_name = 'Заказ'
        verbose_name_plural = 'Заказы'
        ordering = ['-created_at']

    def __str__(self):
        return f'Заказ #{self.id} — {self.client_name} ({self.total_amount} ₸) [{self.get_status_display()}]'

    @property
    def items_count(self) -> int:
        return self.items.count()

    def save(self, *args, **kwargs):
        is_new = self.pk is None
        old_status = None
        if not is_new:
            orig = Order.objects.filter(pk=self.pk).values('status', 'accrued_bonuses').first()
            if orig:
                old_status = orig['status']

        # При смене статуса заказа на 'delivered' (выдан), начисляем пользователю 2% от суммы заказа
        if self.status == 'delivered' and (is_new or old_status != 'delivered') and self.accrued_bonuses == Decimal('0.00'):
            target_user = self.user
            if not target_user and self.client_phone:
                clean_phone = ''.join(filter(str.isdigit, self.client_phone))
                from users.models import CustomerProfile
                prof = CustomerProfile.objects.filter(
                    phone_number__endswith=clean_phone[-10:] if len(clean_phone) >= 10 else clean_phone
                ).select_related('user').first()
                if prof:
                    target_user = prof.user
                    self.user = target_user

            if target_user:
                bonus_to_accrue = (self.total_amount * Decimal('0.02')).quantize(Decimal('0.01'))
                if bonus_to_accrue > Decimal('0.00'):
                    from users.models import CustomerProfile
                    profile, _ = CustomerProfile.objects.get_or_create(user=target_user)
                    profile.bonus_balance = (profile.bonus_balance or Decimal('0.00')) + bonus_to_accrue
                    profile.save(update_fields=['bonus_balance'])
                    self.accrued_bonuses = bonus_to_accrue
                    if kwargs.get('update_fields') is not None and 'accrued_bonuses' not in kwargs['update_fields']:
                        kwargs['update_fields'] = list(kwargs['update_fields']) + ['accrued_bonuses']

        super().save(*args, **kwargs)


class OrderItem(models.Model):
    """Позиция оформленного заказа с фиксированной ценой на момент покупки"""
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='items',
        verbose_name='Заказ'
    )
    product = models.ForeignKey(
        Product,
        on_delete=models.PROTECT,
        related_name='order_items',
        verbose_name='Товар'
    )
    quantity = models.DecimalField(
        'Количество / Вес',
        max_digits=10,
        decimal_places=3,
        help_text='Зафиксированный вес или количество единиц'
    )
    price_at_moment = models.DecimalField(
        'Цена на момент заказа (₸)',
        max_digits=12,
        decimal_places=2,
        help_text='Зафиксированная стоимость за 1 шт или 1 кг'
    )

    class Meta:
        verbose_name = 'Позиция заказа'
        verbose_name_plural = 'Позиции заказов'
        ordering = ['id']

    def __str__(self):
        unit = 'кг' if self.product.is_weight else 'шт'
        return f'{self.product.name} × {self.quantity} {unit} @ {self.price_at_moment} ₸'

    @property
    def total_price(self) -> Decimal:
        return (self.price_at_moment * self.quantity).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)


class PaymentTransaction(models.Model):
    """
    Платежная транзакция заказа (Kaspi Pay, Halyk, наличные).
    Хранит информацию о статусе оплаты, внешнем ID транзакции банка и аудит-логе.
    """
    PAYMENT_SYSTEM_CHOICES = [
        ('kaspi', 'Kaspi Pay'),
        ('halyk', 'Halyk Bank (Epay)'),
        ('cash', 'Наличные при получении'),
    ]

    STATUS_CHOICES = [
        ('pending', 'Ожидает оплаты'),
        ('success', 'Успешно оплачено'),
        ('failed', 'Ошибка оплаты'),
    ]

    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='transactions',
        verbose_name='Заказ'
    )
    payment_system = models.CharField(
        'Платежная система',
        max_length=32,
        choices=PAYMENT_SYSTEM_CHOICES,
        default='kaspi',
        db_index=True
    )
    amount = models.DecimalField(
        'Сумма транзакции (₸)',
        max_digits=12,
        decimal_places=2,
        help_text='Фактическая сумма списания в тенге'
    )
    status = models.CharField(
        'Статус транзакции',
        max_length=32,
        choices=STATUS_CHOICES,
        default='pending',
        db_index=True
    )
    external_id = models.CharField(
        'ID транзакции в банке',
        max_length=255,
        blank=True,
        null=True,
        db_index=True,
        help_text='Номер транзакции на стороне Kaspi Pay / Halyk'
    )
    payload = models.JSONField(
        'Сырые данные банка (webhook)',
        default=dict,
        blank=True,
        help_text='Полный JSON-ответ или callback от платежного шлюза'
    )
    error_message = models.TextField(
        'Текст ошибки',
        blank=True,
        help_text='Сообщение об ошибке от банка при неуспешной оплате'
    )
    created_at = models.DateTimeField('Дата создания', auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField('Дата обновления', auto_now=True)

    class Meta:
        verbose_name = 'Платежная транзакция'
        verbose_name_plural = 'Платежные транзакции'
        ordering = ['-created_at']

    def __str__(self):
        return f'Транзакция #{self.id} [{self.get_payment_system_display()}] — Заказ #{self.order_id} ({self.amount} ₸) [{self.get_status_display()}]'


class Review(models.Model):
    """
    Отзывы покупателей о товарах (с предварительной модерацией)
    """
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='reviews',
        verbose_name='Пользователь'
    )
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name='reviews',
        verbose_name='Товар'
    )
    rating = models.PositiveSmallIntegerField(
        'Оценка (1-5)',
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        help_text='Оценка товара от 1 до 5 звезд'
    )
    text = models.TextField('Текст отзыва')
    is_approved = models.BooleanField(
        'Одобрен',
        default=False,
        db_index=True,
        help_text='Если включено: отзыв отображается в карточке товара на сайте'
    )
    created_at = models.DateTimeField('Дата создания', auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField('Дата обновления', auto_now=True)

    class Meta:
        verbose_name = 'Отзыв о товаре'
        verbose_name_plural = 'Отзывы о товарах'
        ordering = ['-created_at']

    def __str__(self):
        status = '✓' if self.is_approved else '⏳'
        return f'[{status}] {self.user.username} о «{self.product.name}»: {self.rating}★'




