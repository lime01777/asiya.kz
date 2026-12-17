from decimal import Decimal
from typing import List, Dict, Any, Optional
from django.db import models
from rest_framework import serializers
from drf_spectacular.utils import extend_schema_field
from .models import Category, Store, Product, StoreStock, Cart, CartItem, Order, OrderItem, PaymentTransaction, PromoCode, Review


class ProductShortSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    image = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id',
            'name',
            'sku',
            'barcode',
            'is_weight',
            'category_name',
            'image',
        ]

    @extend_schema_field(serializers.CharField(allow_null=True))
    def get_image(self, obj) -> Optional[str]:
        if not obj.image:
            return None
        val = str(obj.image)
        if val.startswith('http://') or val.startswith('https://'):
            return val
        request = self.context.get('request')
        if request:
            return request.build_absolute_uri(obj.image.url)
        return obj.image.url


class CategorySerializer(serializers.ModelSerializer):
    children = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'parent', 'children']

    @extend_schema_field(serializers.ListField(child=serializers.DictField()))
    def get_children(self, obj) -> List[Dict[str, Any]]:
        return [{'id': child.id, 'name': child.name, 'slug': child.slug} for child in obj.children.all()]


class StoreSerializer(serializers.ModelSerializer):
    class Meta:
        model = Store
        fields = ['id', 'name', 'address', 'phone', 'is_active']


class ProductCatalogSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    price = serializers.SerializerMethodField()
    old_price = serializers.SerializerMethodField()
    has_discount = serializers.SerializerMethodField()
    stock = serializers.SerializerMethodField()
    image = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id',
            'name',
            'sku',
            'barcode',
            'description',
            'image',
            'is_weight',
            'category',
            'price',
            'old_price',
            'has_discount',
            'stock',
        ]

    @extend_schema_field(serializers.CharField(allow_null=True))
    def get_image(self, obj) -> Optional[str]:
        if not obj.image:
            return None
        val = str(obj.image)
        if val.startswith('http://') or val.startswith('https://'):
            return val
        request = self.context.get('request')
        if request:
            return request.build_absolute_uri(obj.image.url)
        return obj.image.url

    def _get_stock_entry(self, obj):
        store_id = self.context.get('store_id')
        if store_id:
            entry = StoreStock.objects.filter(product=obj, store_id=store_id).first()
            if entry:
                return entry
        discounted = StoreStock.objects.filter(
            product=obj,
            old_price__isnull=False,
            old_price__gt=models.F('price')
        ).first()
        if discounted:
            return discounted
        return StoreStock.objects.filter(product=obj).first()

    @extend_schema_field(serializers.DecimalField(max_digits=12, decimal_places=2, allow_null=True))
    def get_price(self, obj) -> Optional[Decimal]:
        entry = self._get_stock_entry(obj)
        return entry.price if entry else None

    @extend_schema_field(serializers.DecimalField(max_digits=12, decimal_places=2, allow_null=True))
    def get_old_price(self, obj) -> Optional[Decimal]:
        entry = self._get_stock_entry(obj)
        return entry.old_price if entry else None

    @extend_schema_field(serializers.BooleanField())
    def get_has_discount(self, obj) -> bool:
        entry = self._get_stock_entry(obj)
        if entry and entry.old_price and entry.price:
            return entry.old_price > entry.price
        return False

    @extend_schema_field(serializers.DecimalField(max_digits=12, decimal_places=3))
    def get_stock(self, obj) -> Decimal:
        entry = self._get_stock_entry(obj)
        return entry.stock if entry else Decimal('0.000')


class SearchSuggestSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()
    category_name = serializers.CharField(source='category.name', read_only=True)
    price = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = ['id', 'name', 'sku', 'image', 'price', 'category_name']

    @extend_schema_field(serializers.CharField(allow_null=True))
    def get_image(self, obj) -> Optional[str]:
        if not obj.image:
            return None
        val = str(obj.image)
        if val.startswith('http://') or val.startswith('https://'):
            return val
        request = self.context.get('request')
        if request:
            return request.build_absolute_uri(obj.image.url)
        return obj.image.url

    @extend_schema_field(serializers.FloatField(allow_null=True))
    def get_price(self, obj) -> Optional[float]:
        store_id = self.context.get('store_id')
        entry = None
        if store_id:
            entry = StoreStock.objects.filter(product=obj, store_id=store_id).first()
        if not entry:
            entry = StoreStock.objects.filter(product=obj).first()
        return float(entry.price) if entry and entry.price else None


class QrPaymentResponseSerializer(serializers.Serializer):
    order_id = serializers.IntegerField()
    total_amount = serializers.DecimalField(max_digits=12, decimal_places=2)
    currency = serializers.CharField(default='KZT')
    status = serializers.CharField()
    status_display = serializers.CharField()
    qr_text = serializers.CharField()
    qr_code_base64 = serializers.CharField()
    qr_code_data_uri = serializers.CharField()


class MockSuccessResponseSerializer(serializers.Serializer):
    message = serializers.CharField()
    order_id = serializers.IntegerField()
    total_amount = serializers.DecimalField(max_digits=12, decimal_places=2)
    status = serializers.CharField()
    status_display = serializers.CharField()
    updated_at = serializers.DateTimeField()



class CartItemSerializer(serializers.ModelSerializer):
    product = ProductShortSerializer(read_only=True)
    unit_price = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    total_price = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    available_stock = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = [
            'id',
            'product',
            'quantity',
            'unit_price',
            'total_price',
            'available_stock',
            'created_at',
            'updated_at',
        ]

    def get_available_stock(self, obj) -> Decimal:
        stock_entry = StoreStock.objects.filter(store=obj.cart.store, product=obj.product).first()
        return stock_entry.stock if stock_entry else Decimal('0.000')


class PromoCodeSerializer(serializers.ModelSerializer):
    class Meta:
        model = PromoCode
        fields = [
            'id',
            'code',
            'discount_type',
            'discount_value',
            'valid_from',
            'valid_to',
            'active',
            'max_uses',
            'current_uses',
        ]


class ApplyPromoCodeSerializer(serializers.Serializer):
    code = serializers.CharField(max_length=50, required=True, help_text='Код промокода для применения')


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    store_name = serializers.CharField(source='store.name', read_only=True)
    store_address = serializers.CharField(source='store.address', read_only=True)
    promo_code = PromoCodeSerializer(read_only=True)
    original_total = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    discount_amount = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    total_price = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    total_items_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Cart
        fields = [
            'id',
            'store',
            'store_name',
            'store_address',
            'session_key',
            'promo_code',
            'total_items_count',
            'original_total',
            'discount_amount',
            'total_price',
            'items',
            'created_at',
            'updated_at',
        ]


class CartAddSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    quantity = serializers.DecimalField(max_digits=10, decimal_places=3)
    store_id = serializers.IntegerField(required=False)

    def validate_quantity(self, value):
        if value <= Decimal('0'):
            raise serializers.ValidationError('Количество должно быть строго больше нуля.')
        return value

    def validate(self, attrs):
        product_id = attrs.get('product_id')
        try:
            product = Product.objects.get(id=product_id)
        except Product.DoesNotExist:
            raise serializers.ValidationError({'product_id': 'Товар с указанным ID не найден.'})
        attrs['product'] = product

        store_id = attrs.get('store_id')
        if store_id:
            store = Store.objects.filter(id=store_id, is_active=True).first()
            if not store:
                store = (
                    Store.objects.filter(name__icontains='Жана Кала', is_active=True).first()
                    or Store.objects.filter(is_active=True).first()
                )
            if not store:
                raise serializers.ValidationError({'store_id': 'Филиал не найден или не активен.'})
            attrs['store'] = store

        return attrs


class CartUpdateSerializer(serializers.Serializer):
    quantity = serializers.DecimalField(max_digits=10, decimal_places=3)

    def validate_quantity(self, value):
        if value <= Decimal('0'):
            raise serializers.ValidationError('Количество должно быть строго больше нуля.')
        return value


class CartSwitchStoreSerializer(serializers.Serializer):
    store_id = serializers.IntegerField(required=True, help_text='ID нового выбранного филиала')
    items = serializers.ListField(
        child=serializers.DictField(),
        required=False,
        allow_empty=True,
        help_text='Позиции корзины из клиента для синхронизации при пустой серверной сессии'
    )


class CheckoutSerializer(serializers.Serializer):
    client_name = serializers.CharField(max_length=255, required=True)
    client_phone = serializers.CharField(max_length=50, required=True)
    delivery_address = serializers.CharField(max_length=500, required=True)
    store_id = serializers.IntegerField(required=False, allow_null=True)
    items = serializers.ListField(child=serializers.DictField(), required=False)
    applied_bonuses = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        required=False,
        default=Decimal('0.00'),
        help_text='Количество бонусов для списания'
    )

    def validate_client_name(self, value):
        val = value.strip()
        if not val:
            raise serializers.ValidationError('Имя клиента не может быть пустым.')
        return val

    def validate_client_phone(self, value):
        val = value.strip()
        if len(val) < 5:
            raise serializers.ValidationError('Укажите корректный контактный номер телефона.')
        return val

    def validate_delivery_address(self, value):
        val = value.strip()
        if not val:
            raise serializers.ValidationError('Адрес доставки обязателен.')
        return val


class OrderItemSerializer(serializers.ModelSerializer):
    product = ProductShortSerializer(read_only=True)
    total_price = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)

    class Meta:
        model = OrderItem
        fields = [
            'id',
            'product',
            'quantity',
            'price_at_moment',
            'total_price',
        ]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    store_name = serializers.CharField(source='store.name', read_only=True)
    store_address = serializers.CharField(source='store.address', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    manager_name = serializers.SerializerMethodField()

    @extend_schema_field(serializers.CharField(allow_null=True))
    def get_manager_name(self, obj):
        if not obj.manager:
            return None
        return obj.manager.get_full_name() or obj.manager.username

    class Meta:
        model = Order
        fields = [
            'id',
            'cart_session',
            'store',
            'store_name',
            'store_address',
            'total_amount',
            'applied_bonuses',
            'accrued_bonuses',
            'client_name',
            'client_phone',
            'delivery_address',
            'manager',
            'manager_name',
            'status',
            'status_display',
            'tracking_url',
            'items',
            'created_at',
            'updated_at',
        ]


class PaymentTransactionSerializer(serializers.ModelSerializer):
    payment_system_display = serializers.CharField(source='get_payment_system_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = PaymentTransaction
        fields = [
            'id',
            'order',
            'payment_system',
            'payment_system_display',
            'amount',
            'status',
            'status_display',
            'external_id',
            'error_message',
            'created_at',
            'updated_at',
        ]


class PaymentWebhookSerializer(serializers.Serializer):
    """Сериализатор входящего вебхука от платежных систем Kaspi Pay и Halyk Bank (Epay)"""
    external_id = serializers.CharField(required=False, allow_blank=True, help_text='ID транзакции в банке')
    txn_id = serializers.CharField(required=False, allow_blank=True, help_text='Алиас ID транзакции для Kaspi')
    id = serializers.CharField(required=False, allow_blank=True, help_text='Алиас ID транзакции для Halyk')
    order_id = serializers.IntegerField(required=False, allow_null=True, help_text='ID заказа в интернет-магазине «Азия»')
    account = serializers.CharField(required=False, allow_blank=True, help_text='Номер счета / заказа в Kaspi Pay')
    invoiceId = serializers.CharField(required=False, allow_blank=True, help_text='Номер счета / заказа в Halyk Epay')
    payment_system = serializers.ChoiceField(choices=['kaspi', 'halyk', 'cash'], required=False, default='kaspi')
    amount = serializers.DecimalField(max_digits=12, decimal_places=2, required=False, allow_null=True)
    status = serializers.CharField(required=False, allow_blank=True, help_text='Статус операции (success, PAID, failed, etc.)')
    code = serializers.CharField(required=False, allow_blank=True, help_text='Код ответа банка (ok, error, etc.)')
    command = serializers.CharField(required=False, allow_blank=True, help_text='Команда Kaspi (pay, check)')


class PaymentWebhookResponseSerializer(serializers.Serializer):
    """Строгий ответ банку на входящий вебхук"""
    result = serializers.IntegerField(default=0, help_text='0 - успех для Kaspi Pay')
    code = serializers.CharField(default='ok', help_text='ok - успех для Halyk Epay')
    status = serializers.CharField(default='success')
    message = serializers.CharField(default='Payment processed successfully')
    txn_id = serializers.CharField(required=False, allow_blank=True)
    order_id = serializers.IntegerField(required=False, allow_null=True)


class ReviewSerializer(serializers.ModelSerializer):
    """Сериализатор отображения одобренных отзывов к товару"""
    user_name = serializers.SerializerMethodField()

    class Meta:
        model = Review
        fields = [
            'id',
            'user',
            'user_name',
            'product',
            'rating',
            'text',
            'created_at',
            'is_approved',
        ]
        read_only_fields = ['id', 'user', 'user_name', 'product', 'created_at', 'is_approved']

    def get_user_name(self, obj) -> str:
        if obj.user:
            if obj.user.first_name:
                return f"{obj.user.first_name} {obj.user.last_name[:1]}." if obj.user.last_name else obj.user.first_name
            return obj.user.username
        return 'Покупатель'


class ReviewCreateSerializer(serializers.ModelSerializer):
    """Сериализатор создания нового отзыва покупателем"""
    class Meta:
        model = Review
        fields = ['rating', 'text']

    def validate_rating(self, value):
        if value < 1 or value > 5:
            raise serializers.ValidationError('Оценка должна быть целым числом от 1 до 5.')
        return value

    def validate_text(self, value):
        cleaned = (value or '').strip()
        if not cleaned:
            raise serializers.ValidationError('Текст отзыва не может быть пустым.')
        if len(cleaned) < 3:
            raise serializers.ValidationError('Текст отзыва слишком короткий (минимум 3 символа).')
        return cleaned



