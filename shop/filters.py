from typing import Optional
import django_filters
from django.db import models
from .models import Product, Store


class ProductFilter(django_filters.FilterSet):
    """
    Фильтр каталога товаров супермаркета «Азия»:
    - category: по ID или slug категории (с поиском по дочерним категориям)
    - min_price / max_price: фильтрация по цене в связанной модели StoreStock
    - is_weight: весовой (true) или штучный (false)
    - in_stock: наличие на складе (stock > 0 для выбранного store)
    - has_discount: акционные товары со старой ценой
    - store_id / store: привязка к конкретному филиалу
    """

    category = django_filters.CharFilter(
        method='filter_category',
        help_text='ID или slug категории (например: 1 или bakery)'
    )
    min_price = django_filters.NumberFilter(
        method='filter_min_price',
        help_text='Минимальная цена (₸) для выбранного филиала'
    )
    max_price = django_filters.NumberFilter(
        method='filter_max_price',
        help_text='Максимальная цена (₸) для выбранного филиала'
    )
    is_weight = django_filters.BooleanFilter(
        field_name='is_weight',
        help_text='Тип фасовки: true — весовой, false — штучный'
    )
    in_stock = django_filters.BooleanFilter(
        method='filter_in_stock',
        help_text='Только товары в наличии: true — stock > 0'
    )
    has_discount = django_filters.BooleanFilter(
        method='filter_has_discount',
        help_text='Товары со скидкой (где old_price > price)'
    )
    store_id = django_filters.NumberFilter(
        method='filter_store',
        help_text='ID филиала супермаркета «Азия»'
    )
    store = django_filters.NumberFilter(
        method='filter_store',
        help_text='ID филиала супермаркета (алиас к store_id)'
    )

    class Meta:
        model = Product
        fields = [
            'category',
            'min_price',
            'max_price',
            'is_weight',
            'in_stock',
            'has_discount',
            'store_id',
            'store',
        ]

    def _get_store_id(self) -> Optional[int]:
        val = self.data.get('store_id') or self.data.get('store')
        if val is not None and str(val).strip().isdigit():
            req_id = int(val)
            if Store.objects.filter(id=req_id, is_active=True).exists():
                return req_id
            default_store = (
                Store.objects.filter(name__icontains='Жана Кала', is_active=True).first()
                or Store.objects.filter(is_active=True).first()
            )
            return default_store.id if default_store else None
        return None

    def filter_category(self, queryset, name, value):
        if not value:
            return queryset
        val_str = str(value).strip()
        if val_str.isdigit():
            cat_id = int(val_str)
            return queryset.filter(
                models.Q(category_id=cat_id) |
                models.Q(category__parent_id=cat_id)
            ).distinct()

        return queryset.filter(
            models.Q(category__slug=val_str) |
            models.Q(category__parent__slug=val_str)
        ).distinct()

    def filter_min_price(self, queryset, name, value):
        store_id = self._get_store_id()
        if store_id:
            return queryset.filter(stocks__store_id=store_id, stocks__price__gte=value).distinct()
        return queryset.filter(stocks__price__gte=value).distinct()

    def filter_max_price(self, queryset, name, value):
        store_id = self._get_store_id()
        if store_id:
            return queryset.filter(stocks__store_id=store_id, stocks__price__lte=value).distinct()
        return queryset.filter(stocks__price__lte=value).distinct()

    def filter_in_stock(self, queryset, name, value):
        store_id = self._get_store_id()
        if value is True:
            if store_id:
                return queryset.filter(stocks__store_id=store_id, stocks__stock__gt=0).distinct()
            return queryset.filter(stocks__stock__gt=0).distinct()
        elif value is False:
            if store_id:
                return queryset.filter(
                    models.Q(stocks__store_id=store_id, stocks__stock__lte=0) |
                    ~models.Q(stocks__store_id=store_id)
                ).distinct()
            return queryset.filter(stocks__stock__lte=0).distinct()
        return queryset

    def filter_has_discount(self, queryset, name, value):
        store_id = self._get_store_id()
        if value is True:
            if store_id:
                return queryset.filter(
                    stocks__store_id=store_id,
                    stocks__old_price__isnull=False,
                    stocks__old_price__gt=models.F('stocks__price')
                ).distinct()
            return queryset.filter(
                stocks__old_price__isnull=False,
                stocks__old_price__gt=models.F('stocks__price')
            ).distinct()
        elif value is False:
            if store_id:
                return queryset.filter(
                    models.Q(stocks__store_id=store_id, stocks__old_price__isnull=True) |
                    models.Q(stocks__store_id=store_id, stocks__old_price__lte=models.F('stocks__price'))
                ).distinct()
            return queryset.filter(
                models.Q(stocks__old_price__isnull=True) |
                models.Q(stocks__old_price__lte=models.F('stocks__price'))
            ).distinct()
        return queryset

    def filter_store(self, queryset, name, value):
        store_id = self._get_store_id()
        if store_id:
            return queryset.filter(stocks__store_id=store_id).distinct()
        return queryset
