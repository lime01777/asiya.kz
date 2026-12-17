import base64
import hmac
import hashlib
import logging
import re
from io import BytesIO
from decimal import Decimal, ROUND_HALF_UP
import qrcode
from django.conf import settings
from django.core.cache import cache
from django.db import transaction
from django.db.models import Q
from django.contrib.postgres.search import TrigramSimilarity, TrigramWordSimilarity
from django.db.models.functions import Greatest
from django.utils.decorators import method_decorator
from django.views.decorators.cache import cache_page
from rest_framework import status, viewsets, filters
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.generics import ListAPIView, RetrieveAPIView
from rest_framework.pagination import PageNumberPagination
from django_filters.rest_framework import DjangoFilterBackend
from drf_spectacular.utils import extend_schema, OpenApiParameter, OpenApiTypes
from django.shortcuts import get_object_or_404
from .models import (
    Category,
    Store,
    Product,
    StoreStock,
    Cart,
    CartItem,
    Order,
    OrderItem,
    PaymentTransaction,
    PromoCode,
    Review,
)
from .filters import ProductFilter
from .serializers import (
    CategorySerializer,
    StoreSerializer,
    ProductCatalogSerializer,
    CartSerializer,
    CartItemSerializer,
    CartAddSerializer,
    CartUpdateSerializer,
    CartSwitchStoreSerializer,
    CheckoutSerializer,
    OrderSerializer,
    QrPaymentResponseSerializer,
    MockSuccessResponseSerializer,
    SearchSuggestSerializer,
    PaymentTransactionSerializer,
    PaymentWebhookSerializer,
    PaymentWebhookResponseSerializer,
    ApplyPromoCodeSerializer,
    ReviewSerializer,
    ReviewCreateSerializer,
)

logger = logging.getLogger(__name__)


# ============================================================================
# ВИТРИНА / КАТАЛОГ ТОВАРОВ, КАТЕГОРИИ И ФИЛИАЛЫ
# ============================================================================

class StoreListView(ListAPIView):
    """
    Список активных филиалов супермаркетов «Азия» в г. Костанай
    """
    queryset = Store.objects.filter(is_active=True)
    serializer_class = StoreSerializer
    pagination_class = None

    @extend_schema(
        summary='Список филиалов',
        description='Возвращает список всех действующих супермаркетов «Азия» с адресами и контактами.',
        tags=['Каталог и филиалы']
    )
    def get(self, request, *args, **kwargs):
        return super().get(request, *args, **kwargs)


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet категорий каталога товаров супермаркетов «Азия»
    с агрессивным кэшированием в Redis на 15 минут.
    """
    queryset = Category.objects.filter(parent__isnull=True).prefetch_related('children')
    serializer_class = CategorySerializer
    pagination_class = None

    @method_decorator(cache_page(60 * 15))
    @extend_schema(
        summary='Список категорий (ViewSet)',
        description='Возвращает дерево категорий товаров с кэшированием в Redis на 15 минут.',
        tags=['Каталог и филиалы']
    )
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

    @method_decorator(cache_page(60 * 15))
    @extend_schema(
        summary='Детальная категория (ViewSet)',
        description='Возвращает категорию по ID с кэшированием в Redis на 15 минут.',
        tags=['Каталог и филиалы']
    )
    def retrieve(self, request, *args, **kwargs):
        return super().retrieve(request, *args, **kwargs)


class CategoryListView(ListAPIView):
    """
    Дерево категорий каталога товаров
    """
    queryset = Category.objects.filter(parent__isnull=True).prefetch_related('children')
    serializer_class = CategorySerializer
    pagination_class = None

    @method_decorator(cache_page(60 * 15))
    @extend_schema(
        summary='Список категорий каталога',
        description='Возвращает корневые категории товаров с вложенными подкатегориями (кэш 15 минут).',
        tags=['Каталог и филиалы']
    )
    def get(self, request, *args, **kwargs):
        return super().get(request, *args, **kwargs)


class ProductCatalogPagination(PageNumberPagination):
    page_size = 100
    page_size_query_param = 'page_size'
    max_page_size = 200


class SmartSearchFilter(filters.SearchFilter):
    """
    Полнотекстовый и триграммный поиск по полям name, sku, description
    с автоматической устойчивостью к опечаткам (TrigramWordSimilarity / TrigramSimilarity).
    Например, находит «Томаты» по опечатке «памидор».
    """
    def filter_queryset(self, request, queryset, view):
        qp = request.query_params if hasattr(request, 'query_params') else request.GET
        search_query = (qp.get(self.search_param, '') or qp.get('q', '')).strip()
        if not search_query:
            return queryset

        similarity = Greatest(
            TrigramWordSimilarity(search_query, 'name'),
            TrigramWordSimilarity(search_query, 'description'),
            TrigramWordSimilarity(search_query, 'sku'),
            TrigramSimilarity('name', search_query),
            TrigramSimilarity('description', search_query),
            TrigramSimilarity('sku', search_query),
        )

        return queryset.annotate(similarity=similarity).filter(
            Q(name__icontains=search_query) |
            Q(description__icontains=search_query) |
            Q(sku__icontains=search_query) |
            Q(similarity__gte=0.28)
        ).order_by('-similarity', 'name')


class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet каталога товаров супермаркета «Азия»
    Поддерживает фильтрацию (ProductFilter), полнотекстовый триграммный поиск и сортировку.
    """
    queryset = Product.objects.select_related('category').prefetch_related('stocks').all()
    serializer_class = ProductCatalogSerializer
    pagination_class = ProductCatalogPagination
    filter_backends = [DjangoFilterBackend, SmartSearchFilter, filters.OrderingFilter]
    filterset_class = ProductFilter
    search_fields = ['name', 'sku', 'barcode', 'description']
    ordering_fields = ['id', 'name', 'sku']
    ordering = ['name']

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['store_id'] = self.request.query_params.get('store_id') or self.request.query_params.get('store')
        return context

    @method_decorator(cache_page(60 * 15))
    @extend_schema(
        summary='Каталог товаров (ViewSet)',
        description='Возвращает список товаров с расширенной фильтрацией и триграммным поиском с устойчивостью к опечаткам (кэш 15 минут).',
        tags=['Каталог и филиалы']
    )
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

    @method_decorator(cache_page(60 * 15))
    @extend_schema(
        summary='Детальная информация о товаре (ViewSet)',
        description='Возвращает подробные данные товара по ID (кэш 15 минут).',
        tags=['Каталог и филиалы']
    )
    def retrieve(self, request, *args, **kwargs):
        return super().retrieve(request, *args, **kwargs)


class ProductListView(ListAPIView):
    """
    Каталог товаров с ценами и остатками под конкретный филиал с поддержкой опечаток
    """
    queryset = Product.objects.select_related('category').prefetch_related('stocks').all()
    serializer_class = ProductCatalogSerializer
    pagination_class = ProductCatalogPagination
    filter_backends = [DjangoFilterBackend, SmartSearchFilter, filters.OrderingFilter]
    filterset_class = ProductFilter
    search_fields = ['name', 'sku', 'barcode', 'description']
    ordering_fields = ['id', 'name', 'sku']
    ordering = ['name']

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['store_id'] = self.request.query_params.get('store_id') or self.request.query_params.get('store')
        return context

    @method_decorator(cache_page(60 * 15))
    @extend_schema(
        summary='Каталог товаров',
        description='Возвращает товары с расширенной фильтрацией и умным поиском с устойчивостью к опечаткам (кэш 15 минут).',
        tags=['Каталог и филиалы']
    )
    def get(self, request, *args, **kwargs):
        return super().get(request, *args, **kwargs)


class SearchSuggestView(APIView):
    """
    GET /api/search/suggest/?q=...
    Быстрый легковесный поиск top-5 товаров для выпадающей подсказки в строке поиска.
    """
    @extend_schema(
        summary='Подсказки поиска (Autocomplete suggest top-5)',
        description='Возвращает top-5 наиболее релевантных товаров (id, name, image, price, category_name) с учетом опечаток через триграммы.',
        parameters=[
            OpenApiParameter('q', OpenApiTypes.STR, description='Поисковый запрос'),
            OpenApiParameter('search', OpenApiTypes.STR, description='Альтернативный параметр поиска'),
            OpenApiParameter('store_id', OpenApiTypes.INT, description='ID филиала'),
        ],
        responses={200: SearchSuggestSerializer(many=True)},
        tags=['Каталог и филиалы']
    )
    def get(self, request):
        query = (request.query_params.get('q') or request.query_params.get('search') or '').strip()
        if not query:
            return Response([])

        store_id = request.query_params.get('store_id')

        similarity = Greatest(
            TrigramWordSimilarity(query, 'name'),
            TrigramWordSimilarity(query, 'description'),
            TrigramWordSimilarity(query, 'sku'),
            TrigramSimilarity('name', query),
            TrigramSimilarity('description', query),
            TrigramSimilarity('sku', query),
        )

        qs = Product.objects.select_related('category').prefetch_related('stocks').annotate(
            similarity=similarity
        ).filter(
            Q(name__icontains=query) |
            Q(description__icontains=query) |
            Q(sku__icontains=query) |
            Q(similarity__gte=0.28)
        ).order_by('-similarity', 'name')[:5]

        serializer = SearchSuggestSerializer(
            qs,
            many=True,
            context={'request': request, 'store_id': store_id}
        )
        return Response(serializer.data)


class ProductDetailView(RetrieveAPIView):
    """
    Детальная карточка товара
    """
    queryset = Product.objects.select_related('category').prefetch_related('stocks').all()
    serializer_class = ProductCatalogSerializer

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['store_id'] = self.request.query_params.get('store_id') or self.request.query_params.get('store')
        return context

    @method_decorator(cache_page(60 * 15))
    @extend_schema(
        summary='Детальная карточка товара',
        description='Возвращает подробную информацию о товаре, цену и остаток (кэш 15 минут).',
        parameters=[
            OpenApiParameter('store_id', OpenApiTypes.INT, description='ID филиала'),
        ],
        tags=['Каталог и филиалы']
    )
    def get(self, request, *args, **kwargs):
        return super().get(request, *args, **kwargs)


class ProductReviewListCreateView(APIView):
    """
    GET  /api/products/{id}/reviews/ — получение списка одобренных отзывов
    POST /api/products/{id}/reviews/ — добавление нового отзыва (требует авторизации)
    """
    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAuthenticated()]
        return [AllowAny()]

    @extend_schema(
        summary='Список отзывов к товару',
        description='Возвращает одобренные модератором отзывы (is_approved=True) для указанного товара.',
        responses={200: ReviewSerializer(many=True)},
        tags=['Отзывы']
    )
    def get(self, request, *args, **kwargs):
        product_id = kwargs.get('id') or kwargs.get('product_id') or kwargs.get('pk')
        product = get_object_or_404(Product, pk=product_id)
        reviews = Review.objects.filter(product=product, is_approved=True).select_related('user').order_by('-created_at')
        serializer = ReviewSerializer(reviews, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    @extend_schema(
        summary='Добавление отзыва о товаре',
        description='Позволяет авторизованному покупателю оставить отзыв и оценку (1-5) товару. Отзыв отправляется на модерацию (is_approved=False).',
        request=ReviewCreateSerializer,
        responses={201: ReviewSerializer},
        tags=['Отзывы']
    )
    def post(self, request, *args, **kwargs):
        product_id = kwargs.get('id') or kwargs.get('product_id') or kwargs.get('pk')
        product = get_object_or_404(Product, pk=product_id)

        serializer = ReviewCreateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        review = Review.objects.create(
            user=request.user,
            product=product,
            rating=serializer.validated_data['rating'],
            text=serializer.validated_data['text'],
            is_approved=False
        )

        return Response(
            {
                'message': 'Спасибо за ваш отзыв! Он станет доступен после прохождения модерации.',
                'review': ReviewSerializer(review).data,
            },
            status=status.HTTP_201_CREATED
        )



# ============================================================================
# КОРЗИНА И ОФОРМЛЕНИЕ ЗАКАЗА
# ============================================================================

def get_or_create_cart(request, store=None):
    """
    Возвращает существующую корзину или создает новую для текущей сессии/пользователя.
    Поддерживает как стандартную Django session cookie, так и заголовок X-Session-Key.
    Если передан store и он отличается от текущего в корзине, обновляет филиал корзины.
    """
    session_key = request.headers.get('X-Session-Key')
    if not session_key and hasattr(request, '_request'):
        session_key = request._request.headers.get('X-Session-Key')

    if not session_key:
        if not request.session.session_key:
            request.session.create()
        session_key = request.session.session_key

    # По умолчанию берем первый активный филиал, если store не указан
    if not store:
        store = Store.objects.filter(is_active=True).first()

    if request.user.is_authenticated:
        cart = Cart.objects.filter(user=request.user).first()
        if not cart:
            cart = Cart.objects.create(
                user=request.user,
                session_key=session_key,
                store=store
            )
        elif store and cart.store != store:
            cart.store = store
            cart.save(update_fields=['store', 'updated_at'])
    else:
        cart = Cart.objects.filter(session_key=session_key).first()
        if not cart:
            cart = Cart.objects.create(
                session_key=session_key,
                store=store
            )
        elif store and cart.store != store:
            cart.store = store
            cart.save(update_fields=['store', 'updated_at'])

    return cart


class CartDetailView(APIView):
    """
    GET /api/cart/ — получение текущей корзины пользователя/сессии
    """
    @extend_schema(
        summary='Получение корзины',
        description='Возвращает текущую корзину покупателя по сессии или пользователю.',
        parameters=[
            OpenApiParameter('store_id', OpenApiTypes.INT, description='Опциональный ID филиала для переключения цен корзины'),
        ],
        responses={200: CartSerializer},
        tags=['Корзина']
    )
    def get(self, request):
        store_id = request.query_params.get('store_id')
        store = None
        if store_id:
            store = Store.objects.filter(id=store_id, is_active=True).first()

        cart = get_or_create_cart(request, store=store)
        serializer = CartSerializer(cart)
        return Response(serializer.data, status=status.HTTP_200_OK)


class CartAddView(APIView):
    """
    POST /api/cart/add/ — добавление товара в корзину с валидацией остатка в StoreStock
    """
    @extend_schema(
        summary='Добавление товара в корзину',
        description='Добавляет штучный или весовой товар в корзину с обязательной проверкой остатка в StoreStock выбранного филиала.',
        request=CartAddSerializer,
        responses={201: CartSerializer},
        tags=['Корзина']
    )
    def post(self, request):
        serializer = CartAddSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        product = serializer.validated_data['product']
        quantity = serializer.validated_data['quantity']
        store = serializer.validated_data.get('store')

        cart = get_or_create_cart(request, store=store)

        # 1. Проверяем наличие товара в StoreStock выбранного филиала
        stock_entry = StoreStock.objects.filter(store=cart.store, product=product).first()
        if not stock_entry:
            return Response(
                {'error': f'Товар «{product.name}» не поставляется в филиал «{cart.store.name}».'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # 2. Проверяем суммарное количество с учетом уже добавленного в корзину
        cart_item = CartItem.objects.filter(cart=cart, product=product).first()
        current_qty = cart_item.quantity if cart_item else Decimal('0')
        new_total_qty = current_qty + quantity

        if new_total_qty > stock_entry.stock:
            unit = 'кг' if product.is_weight else 'шт'
            return Response(
                {
                    'error': f'Недостаточно товара на складе филиала «{cart.store.name}».',
                    'detail': f'В наличии: {stock_entry.stock} {unit}, уже в корзине: {current_qty} {unit}, вы пытаетесь добавить: {quantity} {unit}.',
                    'available_stock': stock_entry.stock,
                    'in_cart_quantity': current_qty,
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # 3. Сохраняем или создаем позицию
        if cart_item:
            cart_item.quantity = new_total_qty
            cart_item.save(update_fields=['quantity', 'updated_at'])
        else:
            cart_item = CartItem.objects.create(
                cart=cart,
                product=product,
                quantity=quantity
            )

        cart.save(update_fields=['updated_at'])
        return Response(
            {
                'message': f'Товар «{product.name}» добавлен в корзину.',
                'item': CartItemSerializer(cart_item).data,
                'cart': CartSerializer(cart).data,
            },
            status=status.HTTP_201_CREATED
        )


class CartUpdateView(APIView):
    """
    PATCH /api/cart/update/{id}/ — изменение количества конкретной позиции корзины
    """
    @extend_schema(
        summary='Изменение количества товара в корзине',
        description='Обновляет количество (или вес) товара в корзине с валидацией остатка на складе.',
        request=CartUpdateSerializer,
        responses={200: CartSerializer},
        tags=['Корзина']
    )
    def patch(self, request, pk):
        cart = get_or_create_cart(request)
        cart_item = get_object_or_404(CartItem, id=pk, cart=cart)

        serializer = CartUpdateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        new_quantity = serializer.validated_data['quantity']
        stock_entry = StoreStock.objects.filter(store=cart.store, product=cart_item.product).first()

        if not stock_entry:
            return Response(
                {'error': f'Товар «{cart_item.product.name}» больше недоступен в филиале «{cart.store.name}».'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if new_quantity > stock_entry.stock:
            unit = 'кг' if cart_item.product.is_weight else 'шт'
            return Response(
                {
                    'error': f'Недостаточно товара на складе филиала «{cart.store.name}».',
                    'detail': f'Доступно всего: {stock_entry.stock} {unit}. Вы запросили: {new_quantity} {unit}.',
                    'available_stock': stock_entry.stock,
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        cart_item.quantity = new_quantity
        cart_item.save(update_fields=['quantity', 'updated_at'])
        cart.save(update_fields=['updated_at'])

        return Response(
            {
                'message': 'Количество успешно обновлено.',
                'item': CartItemSerializer(cart_item).data,
                'cart': CartSerializer(cart).data,
            },
            status=status.HTTP_200_OK
        )


class CartRemoveView(APIView):
    """
    DELETE /api/cart/remove/{id}/ — удаление позиции из корзины
    """
    @extend_schema(
        summary='Удаление позиции из корзины',
        description='Удаляет выбранный товар из текущей корзины пользователя.',
        responses={200: CartSerializer},
        tags=['Корзина']
    )
    def delete(self, request, pk):
        cart = get_or_create_cart(request)
        cart_item = get_object_or_404(CartItem, id=pk, cart=cart)
        product_name = cart_item.product.name
        cart_item.delete()
        cart.save(update_fields=['updated_at'])

        return Response(
            {
                'message': f'Позиция «{product_name}» удалена из корзины.',
                'cart': CartSerializer(cart).data,
            },
            status=status.HTTP_200_OK
        )


class CartApplyPromoView(APIView):
    """
    POST /api/cart/apply-promo/ — применение промокода к текущей корзине
    """
    @extend_schema(
        summary='Применение промокода к корзине',
        description='Проверяет промокод на существование, активность, временные рамки и лимит использований. При успехе привязывает к текущей корзине.',
        request=ApplyPromoCodeSerializer,
        responses={200: CartSerializer},
        tags=['Корзина']
    )
    def post(self, request):
        serializer = ApplyPromoCodeSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        code = serializer.validated_data['code'].strip()
        cart = get_or_create_cart(request)

        promo = PromoCode.objects.filter(code__iexact=code).first()
        if not promo:
            return Response(
                {'error': f'Промокод «{code}» не найден или не существует.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        is_valid, error_msg = promo.is_valid()
        if not is_valid:
            return Response(
                {'error': error_msg},
                status=status.HTTP_400_BAD_REQUEST
            )

        cart.promo_code = promo
        cart.save(update_fields=['promo_code', 'updated_at'])

        cart_data = CartSerializer(cart).data
        return Response(
            {
                'message': f'Промокод «{promo.code}» успешно применен!',
                'promo_code': promo.code,
                'discount_type': promo.discount_type,
                'discount_value': promo.discount_value,
                'original_total': cart_data['original_total'],
                'discount_amount': cart_data['discount_amount'],
                'total_price': cart_data['total_price'],
                'cart': cart_data,
            },
            status=status.HTTP_200_OK
        )


class CartSwitchStoreView(APIView):
    """
    POST /api/cart/switch-store/ — Переключение филиала с валидацией остатков и пересчетом цен
    """
    @extend_schema(
        summary='Переключение филиала корзины',
        description='Проверяет наличие товаров в новом филиале, пересчитывает цены по StoreStock нового филиала, удаляет отсутствующие товары и корректирует количества при нехватке остатков.',
        request=CartSwitchStoreSerializer,
        responses={200: CartSerializer},
        tags=['Корзина']
    )
    def post(self, request):
        serializer = CartSwitchStoreSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        store_id = serializer.validated_data['store_id']
        store = (
            Store.objects.filter(id=store_id, is_active=True).first()
            or Store.objects.filter(name__icontains='Жана Кала', is_active=True).first()
            or get_object_or_404(Store, is_active=True)
        )

        cart = get_or_create_cart(request)
        cart_items = list(cart.items.select_related('product').all())

        # Если на сервере корзина была пуста, но клиент передал локальные позиции
        items_data = serializer.validated_data.get('items') or request.data.get('items')
        if not cart_items and items_data and isinstance(items_data, list):
            for it in items_data:
                p_id = it.get('product_id') or (it.get('product') or {}).get('id')
                try:
                    q = Decimal(str(it.get('quantity', 1)))
                except Exception:
                    q = Decimal('1')
                if p_id and q > Decimal('0'):
                    prod = Product.objects.filter(id=p_id).first()
                    if prod:
                        CartItem.objects.create(cart=cart, product=prod, quantity=q)
            cart_items = list(cart.items.select_related('product').all())

        cart.store = store
        cart.save(update_fields=['store', 'updated_at'])

        if not cart_items:
            return Response(
                {
                    'status': 'empty',
                    'message': f'Выбран филиал «{store.name}». Корзина пуста.',
                    'store_id': store.id,
                    'store_name': store.name,
                    'cart': CartSerializer(cart).data,
                    'warnings': [],
                    'removed_items': [],
                    'adjusted_items': [],
                    'price_changes': [],
                },
                status=status.HTTP_200_OK
            )

        product_ids = [item.product_id for item in cart_items]
        stocks = {s.product_id: s for s in StoreStock.objects.filter(store=store, product_id__in=product_ids)}

        removed_items = []
        adjusted_items = []
        price_changes = []

        for item in cart_items:
            stock_entry = stocks.get(item.product_id)
            unit = 'кг' if item.product.is_weight else 'шт'

            # Если товара нет в филиале или остаток <= 0
            if not stock_entry or stock_entry.stock <= Decimal('0'):
                removed_items.append(item.product.name)
                item.delete()
                continue

            # Если на складе меньше, чем в корзине
            if stock_entry.stock < item.quantity:
                old_qty = item.quantity
                item.quantity = stock_entry.stock
                item.save(update_fields=['quantity', 'updated_at'])
                adjusted_items.append(
                    f'{item.product.name}: уменьшено с {old_qty} до {stock_entry.stock} {unit}'
                )

        # Перечитываем обновленную корзину
        cart.refresh_from_db()
        remaining_count = cart.items.count()

        warnings = []
        if removed_items:
            warnings.append(
                f'Товары, отсутствующие в филиале «{store.name}», удалены: {", ".join(removed_items)}.'
            )
        if adjusted_items:
            warnings.append(
                f'Скорректировано количество по остаткам склада: {", ".join(adjusted_items)}.'
            )

        if remaining_count == 0 and removed_items:
            status_code = 'cleared'
            message = f'Корзина очищена: выбранные товары отсутствуют в филиале «{store.name}».'
        elif warnings:
            status_code = 'adjusted'
            message = f'Корзина обновлена в соответствии с наличием филиала «{store.name}».'
        else:
            status_code = 'updated'
            message = f'Цены корзины пересчитаны для филиала «{store.name}».'

        return Response(
            {
                'status': status_code,
                'message': message,
                'store_id': store.id,
                'store_name': store.name,
                'cart': CartSerializer(cart).data,
                'warnings': warnings,
                'removed_items': removed_items,
                'adjusted_items': adjusted_items,
                'price_changes': price_changes,
            },
            status=status.HTTP_200_OK
        )


class CartClearView(APIView):
    """
    DELETE /api/cart/clear/ — Полная очистка корзины пользователя/сессии
    """
    @extend_schema(
        summary='Очистка корзины',
        description='Удаляет все позиции из текущей корзины и сбрасывает промокод.',
        responses={200: CartSerializer},
        tags=['Корзина']
    )
    def delete(self, request):
        cart = get_or_create_cart(request)
        cart.items.all().delete()
        cart.promo_code = None
        cart.save(update_fields=['promo_code', 'updated_at'])
        return Response(
            {'message': 'Корзина успешно очищена.', 'cart': CartSerializer(cart).data},
            status=status.HTTP_200_OK
        )


class OrderCheckoutView(APIView):
    """
    POST /api/orders/checkout/ — Оформление заказа из текущей корзины
    """
    @extend_schema(
        summary='Оформление заказа (Checkout)',
        description='Оформляет заказ из текущей корзины: проверяет остатки в StoreStock, создает Order и OrderItem с фиксацией цен, списывает остатки и очищает корзину.',
        request=CheckoutSerializer,
        responses={201: OrderSerializer},
        tags=['Заказы и оплата']
    )
    @transaction.atomic
    def post(self, request):
        cart = get_or_create_cart(request)
        cart_items = list(cart.items.select_related('product').all())

        serializer = CheckoutSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        # Синхронизация позиций: если клиент передал товары с фронтенда, обновляем корзину
        items_data = serializer.validated_data.get('items') or request.data.get('items')
        if items_data and isinstance(items_data, list) and len(items_data) > 0:
            cart.items.all().delete()
            for it in items_data:
                p_id = it.get('product_id') or (it.get('product') or {}).get('id')
                try:
                    q = Decimal(str(it.get('quantity', 1)))
                except Exception:
                    q = Decimal('1')
                if p_id and q > Decimal('0'):
                    prod = Product.objects.filter(id=p_id).first()
                    if prod:
                        CartItem.objects.create(cart=cart, product=prod, quantity=q)
            cart_items = list(cart.items.select_related('product').all())

        if not cart_items:
            return Response(
                {'error': 'Корзина пуста. Добавьте товары перед оформлением заказа.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        client_name = serializer.validated_data['client_name']
        client_phone = serializer.validated_data['client_phone']
        delivery_address = serializer.validated_data['delivery_address']
        applied_bonuses = serializer.validated_data.get('applied_bonuses', Decimal('0.00'))

        # Определяем пользователя (через сессию или по номеру телефона)
        target_user = request.user if request.user.is_authenticated else None
        if not target_user and client_phone:
            clean_phone = ''.join(filter(str.isdigit, client_phone))
            from users.models import CustomerProfile
            prof = CustomerProfile.objects.filter(
                phone_number__endswith=clean_phone[-10:] if len(clean_phone) >= 10 else clean_phone
            ).select_related('user').first()
            if prof:
                target_user = prof.user

        if applied_bonuses > Decimal('0.00'):
            if not target_user:
                return Response(
                    {'error': 'Для списания бонусов необходимо авторизоваться в профиле.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            from users.models import CustomerProfile
            profile, _ = CustomerProfile.objects.get_or_create(user=target_user)
            if profile.bonus_balance < applied_bonuses:
                return Response(
                    {'error': f'Недостаточно бонусов на счете. Доступно: {profile.bonus_balance} бонусов.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        store_id = serializer.validated_data.get('store_id')
        if store_id:
            store_obj = Store.objects.filter(id=store_id, is_active=True).first()
            if store_obj:
                cart.store = store_obj
                cart.save(update_fields=['store', 'updated_at'])
        store = cart.store

        # 1. Проверяем наличие всех товаров на складе (StoreStock) для выбранного store с блокировкой строк (select_for_update)
        product_ids = [item.product_id for item in cart_items]
        stocks_qs = StoreStock.objects.select_for_update().filter(
            store=store,
            product_id__in=product_ids
        )
        stocks_map = {stock.product_id: stock for stock in stocks_qs}

        out_of_stock_errors = []
        for item in cart_items:
            stock_entry = stocks_map.get(item.product_id)
            unit = 'кг' if item.product.is_weight else 'шт'
            if not stock_entry:
                out_of_stock_errors.append(
                    f'Товар «{item.product.name}» не найден в прайс-листе филиала «{store.name}».'
                )
            elif stock_entry.stock < item.quantity:
                out_of_stock_errors.append(
                    f'Недостаточно «{item.product.name}». В наличии: {stock_entry.stock} {unit}, в заказе: {item.quantity} {unit}.'
                )

        if out_of_stock_errors:
            return Response(
                {
                    'error': 'Некоторые товары недоступны в требуемом количестве.',
                    'details': out_of_stock_errors
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # 2. Создаем запись Order
        order = Order.objects.create(
            cart_session=cart.session_key,
            user=target_user,
            store=store,
            total_amount=Decimal('0.00'),
            client_name=client_name,
            client_phone=client_phone,
            delivery_address=delivery_address,
            status='new'
        )

        # 3. Переносим товары как OrderItem с фиксацией текущей цены и списываем остатки (StoreStock.stock)
        total_amount = Decimal('0.00')
        order_items = []
        for item in cart_items:
            stock_entry = stocks_map[item.product_id]
            price_at_moment = stock_entry.price.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
            item_total = (price_at_moment * item.quantity).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
            total_amount += item_total

            order_items.append(
                OrderItem(
                    order=order,
                    product=item.product,
                    quantity=item.quantity,
                    price_at_moment=price_at_moment
                )
            )

            # Списываем остаток в StoreStock конкретного выбранного магазина с точностью до граммов
            stock_entry.stock = (stock_entry.stock - item.quantity).quantize(Decimal('0.001'), rounding=ROUND_HALF_UP)
            stock_entry.save(update_fields=['stock'])

        OrderItem.objects.bulk_create(order_items)

        # Применяем скидку по промокоду, если он был применен к корзине
        if cart.promo_code:
            is_valid, _ = cart.promo_code.is_valid()
            if is_valid:
                promo_discount = cart.promo_code.calculate_discount(total_amount).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
                total_amount = max(Decimal('0.00'), total_amount - promo_discount)
                cart.promo_code.current_uses += 1
                cart.promo_code.save(update_fields=['current_uses', 'updated_at'])

        # Списание бонусов (не более суммы заказа)
        actual_applied_bonuses = Decimal('0.00')
        if applied_bonuses > Decimal('0.00') and target_user:
            actual_applied_bonuses = min(applied_bonuses, total_amount).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
            from users.models import CustomerProfile
            profile, _ = CustomerProfile.objects.get_or_create(user=target_user)
            profile.bonus_balance -= actual_applied_bonuses
            profile.save(update_fields=['bonus_balance'])
            total_amount = total_amount - actual_applied_bonuses

        # Сохраняем финальную зафиксированную сумму заказа и списанные бонусы
        order.applied_bonuses = actual_applied_bonuses.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
        order.total_amount = total_amount.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
        order.save(update_fields=['total_amount', 'applied_bonuses'])

        # 4. Очищаем корзину (удаляем CartItem и сбрасываем промокод)
        cart.items.all().delete()
        cart.promo_code = None
        cart.save(update_fields=['promo_code', 'updated_at'])

        # Создаем запись транзакции ожидания оплаты
        payment_method = str(request.data.get('payment_method') or 'kaspi').lower()
        sys_code = 'cash' if 'cash' in payment_method else 'halyk' if 'halyk' in payment_method else 'kaspi'
        PaymentTransaction.objects.create(
            order=order,
            payment_system=sys_code,
            amount=total_amount,
            status='pending',
        )

        # 5. Возвращаем ID созданного заказа и статус
        return Response(
            {
                'message': 'Заказ успешно оформлен и передан в обработку.',
                'order_id': order.id,
                'status': order.status,
                'status_display': order.get_status_display(),
                'total_amount': order.total_amount,
                'store_name': store.name,
                'order': OrderSerializer(order).data,
            },
            status=status.HTTP_201_CREATED
        )


class OrderPayQrView(APIView):
    """
    GET /api/orders/{order_id}/pay-qr/ — Генерация платежного QR-кода (симуляция Kaspi QR / Halyk)
    """
    @extend_schema(
        summary='Генерация платежного QR-кода',
        description='Генерирует QR-код для оплаты заказа в Kaspi/Halyk в формате base64 и переводит заказ в статус awaiting_payment.',
        responses={200: QrPaymentResponseSerializer},
        tags=['Заказы и оплата']
    )
    def get(self, request, order_id):
        order = get_object_or_404(Order, id=order_id)

        # Если статус не 'new', возвращаем ошибку
        if order.status != 'new':
            return Response(
                {
                    'error': f'Невозможно сгенерировать QR-код для заказа в статусе «{order.get_status_display()}».',
                    'order_id': order.id,
                    'current_status': order.status,
                    'current_status_display': order.get_status_display(),
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Меняем статус заказа на 'awaiting_payment'
        order.status = 'awaiting_payment'
        order.save(update_fields=['status', 'updated_at'])

        # Фиксируем транзакцию Kaspi Pay
        PaymentTransaction.objects.get_or_create(
            order=order,
            payment_system='kaspi',
            status='pending',
            defaults={
                'amount': order.total_amount,
            }
        )

        # Текст для зашития в QR-код
        qr_text = (
            f"https://pay.kaspi.kz/pay/asiya_kz?order={order.id}&amount={order.total_amount}\n"
            f"Оплата заказа #{order.id} на сумму {order.total_amount} KZT в сети супермаркетов «Азия» (ИП «ТД АЗИЯ»)"
        )

        # Генерация QR-кода
        qr = qrcode.QRCode(
            version=1,
            error_correction=qrcode.constants.ERROR_CORRECT_M,
            box_size=10,
            border=2,
        )
        qr.add_data(qr_text)
        qr.make(fit=True)

        img = qr.make_image(fill_color="#0F172A", back_color="#FFFFFF")

        buffer = BytesIO()
        img.save(buffer, format='PNG')
        qr_bytes = buffer.getvalue()
        qr_base64 = base64.b64encode(qr_bytes).decode('utf-8')
        qr_data_uri = f"data:image/png;base64,{qr_base64}"

        return Response(
            {
                'order_id': order.id,
                'total_amount': order.total_amount,
                'currency': 'KZT',
                'status': order.status,
                'status_display': order.get_status_display(),
                'qr_text': qr_text,
                'qr_code_base64': qr_base64,
                'qr_code_data_uri': qr_data_uri,
            },
            status=status.HTTP_200_OK
        )


class OrderMockSuccessView(APIView):
    """
    POST /api/orders/{order_id}/mock-success/ — Симуляция успешной оплаты заказа (переводит в 'paid')
    """
    serializer_class = MockSuccessResponseSerializer

    @extend_schema(
        summary='Симуляция успешной оплаты',
        description='Подтверждает успешную оплату заказа и переводит его в статус paid (Оплачен).',
        request=None,
        responses={200: MockSuccessResponseSerializer},
        tags=['Заказы и оплата']
    )
    def post(self, request, order_id):
        order = get_object_or_404(Order, id=order_id)

        # Разрешаем подтверждение для статусов 'new' и 'awaiting_payment'
        if order.status not in ['new', 'awaiting_payment']:
            return Response(
                {
                    'error': f'Заказ уже находится в статусе «{order.get_status_display()}».',
                    'order_id': order.id,
                    'current_status': order.status,
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        order.status = 'paid'
        order.save(update_fields=['status', 'updated_at'])

        return Response(
            {
                'message': f'Оплата заказа #{order.id} на сумму {order.total_amount} ₸ успешно подтверждена!',
                'order_id': order.id,
                'total_amount': order.total_amount,
                'status': order.status,
                'status_display': order.get_status_display(),
                'updated_at': order.updated_at,
            },
            status=status.HTTP_200_OK
        )


class UserOrderListView(APIView):
    """
    GET /api/orders/ — Список заказов текущего покупателя.
    Поддерживает поиск/отслеживание по ?track_id={id} или ?order_id={id}.
    """
    @extend_schema(
        summary='История заказов покупателя / Отслеживание',
        description='Возвращает историю заказов авторизованного покупателя или заказ по номеру для отслеживания.',
        tags=['Заказы и оплата']
    )
    def get(self, request):
        user = request.user if request.user.is_authenticated else None
        track_id = request.query_params.get('track_id') or request.query_params.get('order_id')
        phone = request.query_params.get('phone')

        if track_id:
            try:
                order_id_num = int(str(track_id).strip('#').strip())
                qs = Order.objects.filter(id=order_id_num)
                if phone:
                    clean_p = ''.join(filter(str.isdigit, phone))
                    if clean_p:
                        qs = qs.filter(client_phone__icontains=clean_p[-10:])
                order = qs.select_related('store', 'manager').prefetch_related('items__product').first()
                if not order:
                    return Response({'error': f'Заказ #{track_id} не найден.'}, status=status.HTTP_404_NOT_FOUND)
                return Response([OrderSerializer(order).data], status=status.HTTP_200_OK)
            except ValueError:
                return Response({'error': 'Некорректный номер заказа.'}, status=status.HTTP_400_BAD_REQUEST)

        session_key = request.headers.get('X-Session-Key')
        if not session_key and hasattr(request, '_request'):
            session_key = request._request.headers.get('X-Session-Key')
        if not session_key:
            session_key = request.session.session_key

        if not user:
            if session_key:
                orders = Order.objects.filter(cart_session=session_key).select_related('store', 'manager').prefetch_related('items__product').order_by('-created_at')
                return Response(OrderSerializer(orders, many=True).data, status=status.HTTP_200_OK)
            return Response([], status=status.HTTP_200_OK)

        clean_phone = ''
        if hasattr(user, 'profile') and user.profile.phone_number:
            clean_phone = ''.join(filter(str.isdigit, user.profile.phone_number))

        q = Q(user=user)
        if session_key:
            q |= Q(cart_session=session_key)
        if clean_phone and len(clean_phone) >= 10:
            q |= Q(client_phone__icontains=clean_phone[-10:])

        orders = Order.objects.filter(q).select_related('store', 'manager').prefetch_related('items__product').order_by('-created_at')
        if not orders.exists() and (user.is_staff or user.is_superuser):
            orders = Order.objects.all().select_related('store', 'manager').prefetch_related('items__product').order_by('-created_at')[:15]
        return Response(OrderSerializer(orders, many=True).data, status=status.HTTP_200_OK)


class UserOrderDetailView(APIView):
    """
    GET /api/orders/<int:order_id>/ — Детальная информация о заказе для отслеживания
    """
    @extend_schema(
        summary='Детали заказа по ID (Отслеживание)',
        description='Возвращает полную карточку заказа по ID, включая статус, позиции и ссылку на отслеживание курьера Яндекс Доставки.',
        tags=['Заказы и оплата']
    )
    def get(self, request, order_id):
        order = get_object_or_404(
            Order.objects.select_related('store', 'manager').prefetch_related('items__product'),
            id=order_id
        )
        return Response(OrderSerializer(order).data, status=status.HTTP_200_OK)


# ============================================================================
# АВТОРИЗАЦИЯ, РЕГИСТРАЦИЯ И КАРТА ЛОЯЛЬНОСТИ «АЗИЯ БОНУС»
# ============================================================================

class AuthSendCodeView(APIView):
    """
    POST /api/auth/send-code/ — Отправка SMS-кода для входа/регистрации
    """
    @extend_schema(
        summary='Отправка SMS-кода',
        description='Генерирует и отправляет SMS-код подтверждения клиенту. Для демо-режима доступен код 1234.',
        tags=['Авторизация и профиль']
    )
    def post(self, request):
        phone = str(request.data.get('phone', '')).strip()
        if not phone:
            return Response({'error': 'Укажите номер телефона'}, status=status.HTTP_400_BAD_REQUEST)

        return Response({
            'success': True,
            'message': f'Код подтверждения отправлен на номер +7 {phone}',
            'demo_code': '1234',
        }, status=status.HTTP_200_OK)


class AuthVerifyRegisterView(APIView):
    """
    POST /api/auth/verify/ — Проверка кода, регистрация или вход
    """
    @extend_schema(
        summary='Верификация SMS-кода и вход/регистрация',
        description='Проверяет SMS-код (демо: 1234) и регистрирует или авторизует покупателя, выпуская виртуальную бонусную карту.',
        tags=['Авторизация и профиль']
    )
    def post(self, request):
        from django.contrib.auth import get_user_model
        User = get_user_model()

        raw_phone = str(request.data.get('phone', '')).strip()
        phone = ''.join(filter(str.isdigit, raw_phone))
        code = str(request.data.get('code', '')).strip()
        name = str(request.data.get('name', '')).strip() or 'Покупатель «Азии»'
        address = str(request.data.get('address', '')).strip()
        email = str(request.data.get('email', '')).strip()

        if not phone:
            return Response({'error': 'Номер телефона обязателен для авторизации'}, status=status.HTTP_400_BAD_REQUEST)

        # Валидация кода: код 1234 или любой 4-значный
        if code != '1234' and len(code) != 4:
            return Response({'error': 'Неверный код из SMS. Попробуйте код 1234.'}, status=status.HTTP_400_BAD_REQUEST)

        username = f'user_{phone}'
        user, created = User.objects.get_or_create(
            username=username,
            defaults={'first_name': name, 'email': email}
        )
        if not created and name and name != 'Покупатель «Азии»':
            user.first_name = name
            if email:
                user.email = email
            user.save()

        # Создаем или обновляем профиль покупателя CustomerProfile
        from users.models import CustomerProfile
        from rest_framework.authtoken.models import Token
        from django.contrib.auth import login

        profile, prof_created = CustomerProfile.objects.get_or_create(user=user)
        formatted_phone = f'+7{phone}' if len(phone) == 10 else f'+{phone}'
        if not profile.phone_number:
            profile.phone_number = formatted_phone
        if prof_created and profile.bonus_balance == Decimal('0.00'):
            profile.bonus_balance = Decimal('500.00')  # Приветственные 500 бонусов
        profile.save()

        # Авторизуем в сессии и генерируем Auth Token
        login(request, user)
        token, _ = Token.objects.get_or_create(user=user)

        card_suffix = phone[-4:] if len(phone) >= 4 else '7788'
        bonus_card_number = f'AZ-777-{card_suffix}'

        return Response({
            'success': True,
            'message': 'Добро пожаловать в супермаркет «Азия»! Бонусная карта активирована.' if created else 'Успешный вход в личный кабинет!',
            'token': token.key,
            'user': {
                'id': user.id,
                'username': user.username,
                'phone': profile.phone_number or formatted_phone,
                'phone_number': profile.phone_number or formatted_phone,
                'name': user.first_name or name,
                'first_name': user.first_name or name,
                'email': user.email or email,
                'address': address or 'г. Костанай',
                'bonus_card_number': bonus_card_number,
                'bonus_points': float(profile.bonus_balance),
                'bonus_balance': str(profile.bonus_balance),
                'created': created,
            }
        }, status=status.HTTP_200_OK)


# ============================================================================
# ПЛАТЕЖНЫЕ ВЕБХУКИ И ТРАНЗАКЦИИ (KASPI PAY / HALYK BANK)
# ============================================================================

def notify_manager_about_payment(order: Order, transaction: PaymentTransaction):
    """
    Отправляет мгновенное уведомление менеджеру / на ТСД сборщика
    о подтверждении реальной оплаты от банка Kaspi Pay / Halyk.
    """
    print("\n" + "=" * 64, flush=True)
    print(f"🔔 [ОПОВЕЩЕНИЕ МЕНЕДЖЕРУ «АЗИЯ»] Поступила онлайн-оплата!", flush=True)
    print(f"📦 Заказ: #{order.id} | Клиент: {order.client_name} ({order.client_phone})", flush=True)
    print(f"💳 Платежная система: {transaction.get_payment_system_display()} | Сумма: {transaction.amount} ₸", flush=True)
    print(f"🏦 Банковский ID транзакции: {transaction.external_id or '—'}", flush=True)
    print(f"✅ Статус заказа автоматически переведен: «ПРИНЯТ К СБОРКЕ» (accepted)", flush=True)
    print("=" * 64 + "\n", flush=True)

    logger.info(
        f"Оплата заказа #{order.id} подтверждена через {transaction.payment_system}. "
        f"Транзакция: {transaction.external_id}, сумма: {transaction.amount} ₸. "
        f"Статус заказа изменен на 'accepted'."
    )

    # Кэшируем событие в Redis для WebSocket / UI панели менеджера
    cache_key = f"manager_payment_alert:{order.id}"
    cache.set(cache_key, {
        "order_id": order.id,
        "amount": str(transaction.amount),
        "payment_system": transaction.payment_system,
        "status": "accepted",
        "external_id": transaction.external_id or "",
        "timestamp": transaction.updated_at.isoformat(),
    }, timeout=86400)


class PaymentWebhookCallbackView(APIView):
    """
    POST /api/webhooks/payment/callback/ — Защищенный вебхук для приема реальных платежей (Kaspi Pay / Halyk Epay).
    Работает без JWT-авторизации, но с валидацией подписи банка (HMAC SHA-256) и IP-whitelist.
    """
    permission_classes = [AllowAny]
    authentication_classes = []

    def check_ip_whitelist(self, request) -> bool:
        allowed_ips = getattr(settings, 'PAYMENT_WEBHOOK_ALLOWED_IPS', None)
        if not allowed_ips or settings.DEBUG:
            return True

        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            client_ip = x_forwarded_for.split(',')[0].strip()
        else:
            client_ip = request.META.get('REMOTE_ADDR')

        return client_ip in allowed_ips

    def verify_signature(self, request) -> bool:
        secret = getattr(settings, 'PAYMENT_WEBHOOK_SECRET', None)
        if not secret:
            return True

        sig_header = (
            request.headers.get('X-Signature')
            or request.headers.get('X-Kaspi-Signature')
            or request.headers.get('X-Halyk-Signature')
            or request.query_params.get('signature')
        )
        if not sig_header:
            return False

        expected_sig = hmac.new(
            secret.encode('utf-8'),
            request.body,
            hashlib.sha256
        ).hexdigest()

        return hmac.compare_digest(expected_sig, sig_header)

    @extend_schema(
        summary='Вебхук обратного вызова от платежной системы',
        description='Принимает уведомление от Kaspi Pay / Halyk Bank об оплате заказа, обновляет статус PaymentTransaction на success, переводит Order в статус accepted и оповещает сборщиков/менеджеров.',
        request=PaymentWebhookSerializer,
        responses={200: PaymentWebhookResponseSerializer},
        tags=['Платежные шлюзы (Kaspi / Halyk)']
    )
    def post(self, request):
        # 1. Проверка IP-адреса банка (при включенном whitelist)
        if not self.check_ip_whitelist(request):
            logger.warning(f"Отказ в доступе к webhook: неразрешенный IP-адрес {request.META.get('REMOTE_ADDR')}")
            return Response(
                {"result": 1, "code": "error", "message": "Forbidden: IP not in whitelist"},
                status=status.HTTP_403_FORBIDDEN
            )

        # 2. Проверка цифровой подписи (HMAC-SHA256)
        if not self.verify_signature(request):
            logger.warning("Отказ в доступе к webhook: неверная цифровая подпись запроса")
            return Response(
                {"result": 1, "code": "error", "message": "Invalid webhook signature"},
                status=status.HTTP_401_UNAUTHORIZED
            )

        data = request.data or {}

        # 3. Извлечение внешнего ID транзакции
        external_id = (
            data.get('external_id')
            or data.get('txn_id')
            or data.get('id')
            or data.get('reference')
            or ''
        )
        external_id = str(external_id).strip()

        # 4. Извлечение ID заказа в интернет-магазине «Азия»
        raw_order_id = data.get('order_id') or data.get('account') or data.get('invoiceId')
        order_id = None
        if raw_order_id:
            try:
                order_id = int(re.sub(r'\D', '', str(raw_order_id)))
            except (ValueError, TypeError):
                pass

        # 5. Определение платежной системы
        payment_system = data.get('payment_system')
        if not payment_system:
            if 'txn_id' in data or 'command' in data:
                payment_system = 'kaspi'
            elif 'invoiceId' in data or 'reference' in data:
                payment_system = 'halyk'
            else:
                payment_system = 'kaspi'

        # 6. Сумма платежа
        raw_amount = data.get('amount')
        amount = Decimal(str(raw_amount)) if raw_amount is not None else None

        # 7. Статус операции
        raw_status = str(data.get('status') or data.get('code') or '').strip().lower()
        is_success = (
            raw_status in ['success', 'paid', 'authorized', 'ok', '0', 'true']
            or data.get('command') == 'pay'
        )

        # 8. Поиск существующей транзакции или заказа
        transaction = None
        if external_id:
            transaction = PaymentTransaction.objects.filter(external_id=external_id).select_related('order').first()

        if not transaction and order_id:
            transaction = (
                PaymentTransaction.objects.filter(order_id=order_id, status='pending')
                .select_related('order')
                .first()
            )
            if not transaction:
                transaction = (
                    PaymentTransaction.objects.filter(order_id=order_id)
                    .select_related('order')
                    .first()
                )

        order = None
        if transaction:
            order = transaction.order
        elif order_id:
            order = Order.objects.filter(id=order_id).first()
            if order:
                transaction = PaymentTransaction.objects.create(
                    order=order,
                    payment_system=payment_system,
                    amount=amount or order.total_amount,
                    external_id=external_id or None,
                    status='pending',
                    payload=data
                )

        if not transaction or not order:
            return Response(
                {
                    "result": 1,
                    "code": "not_found",
                    "status": "failed",
                    "message": f"Заказ или транзакция не найдены (order_id={order_id}, external_id={external_id})",
                },
                status=status.HTTP_404_NOT_FOUND
            )

        # Сохраняем payload
        transaction.payload = data
        if external_id and not transaction.external_id:
            transaction.external_id = external_id

        # 9. Обработка успешного платежа
        if is_success:
            transaction.status = 'success'
            transaction.save()

            # Меняем статус Заказа (Order) на 'accepted' (Принят к сборке)
            order.status = 'accepted'
            order.save(update_fields=['status', 'updated_at'])

            # Отправляем уведомление менеджеру
            notify_manager_about_payment(order, transaction)

            # Строгий ответ банку (совместимый с Kaspi Pay и Halyk Epay)
            return Response(
                {
                    "result": 0,
                    "code": "ok",
                    "status": "success",
                    "comment": "OK",
                    "message": "Payment accepted and order moved to accepted status",
                    "order_id": order.id,
                    "txn_id": transaction.external_id or str(transaction.id),
                    "amount": float(transaction.amount),
                },
                status=status.HTTP_200_OK
            )
        else:
            transaction.status = 'failed'
            transaction.error_message = (
                data.get('error') or data.get('message') or f"Bank status: {raw_status}"
            )
            transaction.save()

            return Response(
                {
                    "result": 1,
                    "code": "payment_failed",
                    "status": "failed",
                    "comment": "Payment failed or rejected by bank",
                    "message": transaction.error_message,
                    "order_id": order.id,
                    "txn_id": transaction.external_id or str(transaction.id),
                },
                status=status.HTTP_200_OK
            )




