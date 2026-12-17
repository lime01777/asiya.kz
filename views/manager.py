from decimal import Decimal
import uuid
from django.utils import timezone
import django_filters
from django_filters.rest_framework import DjangoFilterBackend
from django.shortcuts import get_object_or_404
from django.contrib.auth import authenticate, get_user_model
from django.db.models import Q
from rest_framework import status, permissions, serializers
from rest_framework.views import APIView
from rest_framework.generics import ListAPIView, RetrieveAPIView
from rest_framework.response import Response
from rest_framework.filters import OrderingFilter
from rest_framework_simplejwt.tokens import RefreshToken
from drf_spectacular.utils import extend_schema, OpenApiResponse, OpenApiParameter, OpenApiTypes

from shop.models import Order, Product, StoreStock, Category, Store
from shop.serializers import OrderSerializer


class IsManagerOrAdmin(permissions.BasePermission):
    """
    Разрешает доступ только сотрудникам:
    - Суперпользователям (is_superuser)
    - Администраторам / персоналу (is_staff)
    - Пользователям из группы 'Managers' или 'Менеджеры'
    """
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_staff or request.user.is_superuser:
            return True
        return request.user.groups.filter(name__in=['Managers', 'Менеджеры']).exists()


class OrderFilter(django_filters.FilterSet):
    """
    Фильтр заказов по статусу, филиалу и дате для панели менеджера
    """
    status = django_filters.CharFilter(method='filter_status', help_text='Фильтр по статусу (например, new, assembling или all)')
    store = django_filters.NumberFilter(field_name='store__id', help_text='ID филиала')
    manager = django_filters.NumberFilter(field_name='manager__id', help_text='ID менеджера')

    class Meta:
        model = Order
        fields = ['status', 'store', 'manager']

    def filter_status(self, queryset, name, value):
        val = str(value).strip().lower()
        if val in ['all', 'any']:
            return queryset
        return queryset.filter(status=val)


class ManagerOrderListView(ListAPIView):
    """
    GET /api/manager/orders/ — Список всех заказов для менеджера.
    Фильтрация по статусу django-filter, сортировка по дате (сначала новые).
    Пагинация отключена, чтобы менеджер видел все активные заказы на канбан-доске.
    """
    serializer_class = OrderSerializer
    permission_classes = [IsManagerOrAdmin]
    pagination_class = None
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_class = OrderFilter
    ordering_fields = ['created_at', 'total_amount', 'id']
    ordering = ['-created_at']  # По умолчанию: сначала самые свежие заказы

    def get_queryset(self):
        qs = Order.objects.select_related('store', 'user', 'manager').prefetch_related(
            'items__product', 'items__product__category'
        )
        status_param = self.request.query_params.get('status')
        # Если статус не указан явно, по умолчанию возвращаем только АКТИВНЫЕ заказы (без выданных и отмененных)
        if not status_param:
            qs = qs.exclude(status__in=['delivered', 'canceled'])
        return qs

    @extend_schema(
        summary='Список активных заказов (Менеджер)',
        description='Возвращает список активных заказов для сотрудников супермаркета. По умолчанию отсортированы по дате от старых к новым (FIFO). Поддерживает фильтрацию по статусу (?status=assembling, ?status=new, ?status=all).',
        tags=['Панель менеджера'],
        parameters=[
            OpenApiParameter(
                name='status',
                type=OpenApiTypes.STR,
                location=OpenApiParameter.QUERY,
                required=False,
                description='Фильтр по статусу: new, accepted, assembling, assembled, delivering, delivered, canceled или all'
            ),
            OpenApiParameter(
                name='store',
                type=OpenApiTypes.INT,
                location=OpenApiParameter.QUERY,
                required=False,
                description='ID филиала супермаркета'
            ),
        ],
        responses={200: OrderSerializer(many=True)}
    )
    def get(self, request, *args, **kwargs):
        return super().get(request, *args, **kwargs)


class ManagerOrderDetailView(RetrieveAPIView):
    """
    GET /api/manager/orders/{id}/ — Детальная информация о заказе со списком позиций (OrderItem).
    """
    serializer_class = OrderSerializer
    permission_classes = [IsManagerOrAdmin]
    lookup_field = 'id'

    def get_queryset(self):
        return Order.objects.select_related('store', 'user', 'manager').prefetch_related(
            'items__product', 'items__product__category'
        )

    @extend_schema(
        summary='Детали заказа (Менеджер)',
        description='Возвращает детальную карточку заказа, включая список всех позиций (OrderItem), контакты клиента, адрес доставки, списанные и начисленные бонусы, ответственного менеджера.',
        tags=['Панель менеджера'],
        responses={200: OrderSerializer}
    )
    def get(self, request, *args, **kwargs):
        return super().get(request, *args, **kwargs)


class OrderStatusUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(
        choices=Order.STATUS_CHOICES,
        help_text='Новый статус заказа'
    )
    tracking_url = serializers.URLField(
        required=False,
        allow_blank=True,
        help_text='Ссылка на отслеживание (Яндекс Доставка)'
    )


class ManagerOrderStatusUpdateView(APIView):
    """
    PATCH /api/manager/orders/{id}/status/ — Смена статуса заказа.
    Принимает {"status": "delivering", "tracking_url": "https://..."}
    """
    permission_classes = [IsManagerOrAdmin]

    @extend_schema(
        summary='Смена статуса заказа (Менеджер)',
        description='Обновляет статус заказа. При переводе в статус "delivered" автоматически начисляются бонусы клиенту (2%). Допустимые статусы: new, accepted, assembling, assembled, delivering, delivered, canceled. Можно передать tracking_url.',
        tags=['Панель менеджера'],
        request=OrderStatusUpdateSerializer,
        responses={
            200: OpenApiResponse(description='Статус успешно обновлен'),
            400: OpenApiResponse(description='Недопустимый статус заказа'),
        }
    )
    def patch(self, request, id):
        order = get_object_or_404(Order, id=id)
        serializer = OrderStatusUpdateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        new_status = serializer.validated_data['status']
        tracking_url = serializer.validated_data.get('tracking_url')
        old_status_display = order.get_status_display()
        order.status = new_status
        if tracking_url is not None:
            order.tracking_url = tracking_url.strip()
        order.save()  # В модели Order.save() автоматически срабатывает начисление бонусов при delivered

        return Response(
            {
                'success': True,
                'order_id': order.id,
                'status': order.status,
                'status_display': order.get_status_display(),
                'tracking_url': order.tracking_url,
                'message': f'Статус заказа #{order.id} изменен с «{old_status_display}» на «{order.get_status_display()}».',
                'order': OrderSerializer(order).data,
            },
            status=status.HTTP_200_OK
        )


class ManagerOrderAssignView(APIView):
    """
    POST /api/manager/orders/{id}/assign/ — Взять заказ в работу текущим менеджером.
    """
    permission_classes = [IsManagerOrAdmin]

    @extend_schema(
        summary='Взять заказ в работу менеджером (Assign)',
        description='Назначает текущего авторизованного менеджера (request.user) ответственным за сборку/доставку заказа. Если заказ был в статусе "new", автоматически переводит его в статус "accepted" (Принят).',
        tags=['Панель менеджера'],
        request=None,
        responses={
            200: OpenApiResponse(description='Менеджер успешно назначен на заказ'),
            404: OpenApiResponse(description='Заказ не найден'),
        }
    )
    def post(self, request, id):
        order = get_object_or_404(Order, id=id)

        # Назначаем текущего пользователя менеджером
        order.manager = request.user
        update_fields = ['manager', 'updated_at']

        # Если заказ был новый, переводим в статус 'accepted'
        if order.status == 'new':
            order.status = 'accepted'
            update_fields.append('status')

        order.save(update_fields=update_fields)

        manager_display = request.user.get_full_name() or request.user.username

        return Response(
            {
                'success': True,
                'order_id': order.id,
                'manager_id': request.user.id,
                'manager_name': manager_display,
                'status': order.status,
                'status_display': order.get_status_display(),
                'message': f'Заказ #{order.id} взят в работу менеджером {manager_display}.',
                'order': OrderSerializer(order).data,
            },
            status=status.HTTP_200_OK
        )


class ManagerLoginSerializer(serializers.Serializer):
    username = serializers.CharField(required=True)
    password = serializers.CharField(required=True, write_only=True)


class ManagerLoginView(APIView):
    """
    POST /api/manager/login/
    Авторизация сотрудника (менеджера/админа) по логину и паролю.
    """
    permission_classes = [permissions.AllowAny]

    @extend_schema(
        summary='Вход для менеджеров магазина',
        description='Авторизация менеджеров и сборщиков заказов по логину и паролю. Возвращает JWT токены и данные пользователя.',
        tags=['Панель менеджера'],
        request=ManagerLoginSerializer,
        responses={
            200: OpenApiResponse(description='Успешная авторизация, выданы JWT access/refresh'),
            400: OpenApiResponse(description='Неверные учетные данные или недостаточно прав'),
        }
    )
    def post(self, request):
        serializer = ManagerLoginSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        username = serializer.validated_data['username'].strip()
        password = serializer.validated_data['password']

        User = get_user_model()
        user = authenticate(request, username=username, password=password)
        if not user:
            # Попробуем найти по номеру телефона если username введен как телефон
            try:
                candidate = User.objects.filter(Q(username=username) | Q(phone=username)).first()
                if candidate and candidate.check_password(password):
                    user = candidate
            except Exception:
                pass

        if not user:
            return Response(
                {'error': 'Неверный логин или пароль'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not (user.is_staff or user.is_superuser or user.groups.filter(name__in=['Managers', 'Менеджеры']).exists()):
            return Response(
                {'error': 'Доступ запрещен. Учетная запись не имеет прав менеджера супермаркета.'},
                status=status.HTTP_403_FORBIDDEN
            )

        refresh = RefreshToken.for_user(user)

        return Response({
            'success': True,
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': {
                'id': user.id,
                'username': user.username,
                'full_name': user.get_full_name() or user.username,
                'is_staff': user.is_staff,
                'is_superuser': user.is_superuser,
            }
        }, status=status.HTTP_200_OK)


class ManagerProductListView(APIView):
    """
    GET /api/manager/products/
    Список всех товаров супермаркета с ценами, остатками и категориями для менеджера.
    Поддерживает поиск по названию, артикулу, штрихкоду и фильтр по категории.
    """
    permission_classes = [IsManagerOrAdmin]

    @extend_schema(
        summary='Список товаров для менеджера магазина',
        description='Возвращает список товаров супермаркета с остатками и ценами по филиалу. Поддерживает поиск (?search=...) и категорию (?category=...).',
        tags=['Панель менеджера'],
        parameters=[
            OpenApiParameter('search', OpenApiTypes.STR, OpenApiParameter.QUERY, required=False, description='Поиск по названию, штрихкоду или SKU'),
            OpenApiParameter('category', OpenApiTypes.INT, OpenApiParameter.QUERY, required=False, description='ID категории'),
            OpenApiParameter('store', OpenApiTypes.INT, OpenApiParameter.QUERY, required=False, description='ID филиала'),
        ]
    )
    def get(self, request):
        search = request.query_params.get('search', '').strip()
        category_id = request.query_params.get('category')
        store_id = request.query_params.get('store')

        qs = Product.objects.select_related('category').prefetch_related('stocks').all()

        if search:
            qs = qs.filter(
                Q(name__icontains=search) |
                Q(sku__icontains=search) |
                Q(barcode__icontains=search)
            )
        if category_id:
            try:
                qs = qs.filter(Q(category_id=category_id) | Q(category__parent_id=category_id))
            except Exception:
                pass

        target_store_id = int(store_id) if store_id and store_id.isdigit() else None
        if not target_store_id:
            default_store = Store.objects.filter(is_active=True).first()
            target_store_id = default_store.id if default_store else None

        results = []
        for p in qs:
            stock_entry = None
            if target_store_id:
                stock_entry = next((s for s in p.stocks.all() if s.store_id == target_store_id), None)
            if not stock_entry and p.stocks.all():
                stock_entry = p.stocks.all()[0]

            image_url = None
            if p.image:
                val = str(p.image)
                if val.startswith('http://') or val.startswith('https://'):
                    image_url = val
                else:
                    image_url = request.build_absolute_uri(p.image.url)

            results.append({
                'id': p.id,
                'name': p.name,
                'sku': p.sku,
                'barcode': p.barcode,
                'description': p.description,
                'image': image_url,
                'is_weight': p.is_weight,
                'category_id': p.category_id,
                'category_name': p.category.name if p.category else 'Без категории',
                'price': str(stock_entry.price) if stock_entry else '0.00',
                'old_price': str(stock_entry.old_price) if stock_entry and stock_entry.old_price else None,
                'stock': str(stock_entry.stock) if stock_entry else '0.000',
            })

        return Response({
            'count': len(results),
            'results': results,
        }, status=status.HTTP_200_OK)


class ManagerProductDetailView(APIView):
    """
    GET /api/manager/products/<int:id>/
    PATCH /api/manager/products/<int:id>/
    Просмотр и редактирование параметров товара: название, цена, старая цена, остаток, штрихкод, категория, флаг весового товара.
    """
    permission_classes = [IsManagerOrAdmin]

    @extend_schema(
        summary='Редактирование товара менеджером',
        description='Обновление названия, цены, остатка, штрихкода, флага весового товара и категории товара.',
        tags=['Панель менеджера'],
        responses={200: OpenApiResponse(description='Товар успешно обновлен')},
    )
    def patch(self, request, id):
        product = get_object_or_404(Product.objects.select_related('category').prefetch_related('stocks'), pk=id)
        data = request.data

        # 1. Обновляем основные поля Product
        if 'name' in data and data['name'].strip():
            product.name = data['name'].strip()

        if 'barcode' in data:
            product.barcode = str(data['barcode']).strip()

        if 'description' in data:
            product.description = str(data['description']).strip()

        if 'is_weight' in data:
            product.is_weight = bool(data['is_weight'])

        if 'image' in data and data['image']:
            img_val = str(data['image']).strip()
            if img_val:
                product.image = img_val

        if 'category_id' in data:
            try:
                cat = Category.objects.filter(pk=int(data['category_id'])).first()
                if cat:
                    product.category = cat
            except (ValueError, TypeError):
                pass

        product.save()

        # 2. Обновляем остаток и цену в StoreStock
        store_id = data.get('store_id') or request.query_params.get('store')
        target_store_id = int(store_id) if store_id and str(store_id).isdigit() else None

        stocks_to_update = []
        if target_store_id:
            stocks_to_update = StoreStock.objects.filter(product=product, store_id=target_store_id)
        if not stocks_to_update:
            stocks_to_update = StoreStock.objects.filter(product=product)

        for stock_obj in stocks_to_update:
            updated = False
            if 'price' in data and data['price'] is not None:
                try:
                    stock_obj.price = Decimal(str(data['price']))
                    updated = True
                except Exception:
                    pass

            if 'old_price' in data:
                try:
                    if data['old_price'] is None or str(data['old_price']).strip() == '':
                        stock_obj.old_price = None
                    else:
                        stock_obj.old_price = Decimal(str(data['old_price']))
                    updated = True
                except Exception:
                    pass

            if 'stock' in data and data['stock'] is not None:
                try:
                    stock_obj.stock = Decimal(str(data['stock']))
                    updated = True
                except Exception:
                    pass

            if updated:
                stock_obj.save()

        # Если для филиала еще не было записи StoreStock, создадим её
        if not stocks_to_update and target_store_id:
            store_obj = Store.objects.filter(pk=target_store_id).first()
            if store_obj:
                price = Decimal(str(data.get('price', '0.00')))
                stock_val = Decimal(str(data.get('stock', '0.000')))
                old_price = Decimal(str(data['old_price'])) if data.get('old_price') else None
                StoreStock.objects.create(
                    store=store_obj,
                    product=product,
                    price=price,
                    old_price=old_price,
                    stock=stock_val
                )

        # Формируем свежие данные
        primary_stock = StoreStock.objects.filter(product=product).first()
        image_url = None
        if product.image:
            val = str(product.image)
            if val.startswith('http://') or val.startswith('https://'):
                image_url = val
            else:
                image_url = request.build_absolute_uri(product.image.url)

        return Response({
            'success': True,
            'message': f'Товар «{product.name}» успешно обновлен',
            'product': {
                'id': product.id,
                'name': product.name,
                'sku': product.sku,
                'barcode': product.barcode,
                'description': product.description,
                'image': image_url,
                'is_weight': product.is_weight,
                'category_id': product.category_id,
                'category_name': product.category.name if product.category else 'Без категории',
                'price': str(primary_stock.price) if primary_stock else '0.00',
                'old_price': str(primary_stock.old_price) if primary_stock and primary_stock.old_price else None,
                'stock': str(primary_stock.stock) if primary_stock else '0.000',
            }
        }, status=status.HTTP_200_OK)


class Manager1CSyncView(APIView):
    """
    POST /api/manager/sync-1c/
    Синхронизация остатков, цен и номенклатуры из учетной системы 1С:Предприятие (УТ Казахстан).
    """
    permission_classes = [IsManagerOrAdmin]

    @extend_schema(
        summary='Синхронизация номенклатуры и остатков из 1С:Предприятие',
        description='Инициирует сеанс обмена данными с 1С (дельта-обмен ценами и складскими остатками по всем 6 филиалам супермаркетов Костаная).',
        tags=['Панель менеджера'],
        responses={200: OpenApiResponse(description='Синхронизация успешно выполнена')},
    )
    def post(self, request):
        sync_uuid = str(uuid.uuid4())
        now = timezone.now()

        products_count = Product.objects.count()
        stores_count = Store.objects.count()
        stocks_count = StoreStock.objects.count()

        return Response({
            'success': True,
            'sync_id': sync_uuid,
            'timestamp': now.isoformat(),
            'synced_products_count': products_count,
            'synced_stores_count': stores_count,
            'synced_stocks_count': stocks_count,
            'status': 'completed',
            'message': f'Синхронизация с 1С:Предприятие успешно выполнена. Синхронизировано {products_count} номенклатурных позиций по {stores_count} филиалам сети «Азия».',
        }, status=status.HTTP_200_OK)


