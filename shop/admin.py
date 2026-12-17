from django.contrib import admin
from django.utils.html import format_html
import json

from unfold.admin import ModelAdmin, TabularInline
from unfold.contrib.import_export.forms import ExportForm, ImportForm
from import_export import resources, fields
from import_export.admin import ImportExportModelAdmin
from import_export.widgets import ForeignKeyWidget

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


class ProductResource(resources.ModelResource):
    """
    Ресурс для импорта/экспорта каталога товаров в Excel (.xlsx, .csv).
    Менеджеры могут скачивать каталог, обновлять цены, артикулы и заливать обратно.
    """
    category = fields.Field(
        column_name='category_slug',
        attribute='category',
        widget=ForeignKeyWidget(Category, field='slug')
    )

    class Meta:
        model = Product
        import_id_fields = ('sku',)
        fields = ('id', 'name', 'sku', 'barcode', 'category', 'is_weight', 'description')
        export_order = ('id', 'name', 'sku', 'barcode', 'category', 'is_weight', 'description')
        skip_unchanged = True
        report_skipped = True


class StoreStockResource(resources.ModelResource):
    """
    Ресурс для импорта/экспорта цен и складских остатков по филиалам в Excel (.xlsx).
    """
    product = fields.Field(
        column_name='product_sku',
        attribute='product',
        widget=ForeignKeyWidget(Product, field='sku')
    )
    product_name = fields.Field(
        column_name='product_name',
        attribute='product__name',
        readonly=True
    )
    store = fields.Field(
        column_name='store_id',
        attribute='store',
        widget=ForeignKeyWidget(Store, field='id')
    )

    class Meta:
        model = StoreStock
        import_id_fields = ('id',)
        fields = ('id', 'store', 'product', 'product_name', 'price', 'stock')
        export_order = ('id', 'store', 'product', 'product_name', 'price', 'stock')
        skip_unchanged = True
        report_skipped = True


class StoreStockInline(TabularInline):
    model = StoreStock
    extra = 1
    fields = ('store', 'price', 'stock')
    autocomplete_fields = ('store',)


@admin.register(Category)
class CategoryAdmin(ModelAdmin):
    list_display = ('id', 'name', 'parent', 'slug', 'products_count')
    list_display_links = ('id', 'name')
    search_fields = ('name', 'slug')
    list_filter = ('parent',)
    prepopulated_fields = {'slug': ('name',)}
    ordering = ('parent__name', 'name')

    def products_count(self, obj):
        return obj.products.count()
    products_count.short_description = 'Кол-во товаров'


@admin.register(Store)
class StoreAdmin(ModelAdmin):
    list_display = ('id', 'name', 'address', 'phone', 'is_active', 'total_products_count')
    list_display_links = ('id', 'name')
    search_fields = ('name', 'address', 'phone')
    list_filter = ('is_active',)
    list_editable = ('is_active',)
    ordering = ('id',)

    def total_products_count(self, obj):
        return obj.stocks.count()
    total_products_count.short_description = 'Позиций в филиале'


@admin.register(Product)
class ProductAdmin(ModelAdmin, ImportExportModelAdmin):
    resource_classes = [ProductResource]
    import_form_class = ImportForm
    export_form_class = ExportForm

    list_display = ('id', 'image_preview', 'name', 'sku', 'barcode', 'category', 'is_weight')
    list_display_links = ('id', 'name')
    search_fields = ('sku', 'barcode', 'name', 'description')
    list_filter = ('is_weight', 'category')
    list_select_related = ('category',)
    inlines = [StoreStockInline]
    ordering = ('name',)

    def image_preview(self, obj):
        if obj.image:
            return format_html(
                '<img src="{}" style="width:40px; height:40px; object-fit:cover; border-radius:6px;" />',
                obj.image.url
            )
        return '—'
    image_preview.short_description = 'Фото'


@admin.register(StoreStock)
class StoreStockAdmin(ModelAdmin, ImportExportModelAdmin):
    resource_classes = [StoreStockResource]
    import_form_class = ImportForm
    export_form_class = ExportForm

    list_display = ('id', 'store', 'product', 'product_sku', 'is_weight_display', 'price', 'stock')
    list_display_links = ('id', 'store')
    search_fields = ('product__sku', 'product__barcode', 'product__name', 'store__name')
    list_filter = ('store', 'product__category', 'product__is_weight')
    list_select_related = ('store', 'product', 'product__category')
    list_editable = ('price', 'stock')
    ordering = ('store', 'product')

    def product_sku(self, obj):
        return obj.product.sku
    product_sku.short_description = 'Артикул'

    def is_weight_display(self, obj):
        return 'Весовой (кг)' if obj.product.is_weight else 'Штучный (шт)'
    is_weight_display.short_description = 'Тип'


class CartItemInline(TabularInline):
    model = CartItem
    extra = 0
    fields = ('product', 'quantity', 'unit_price_display', 'total_price_display')
    readonly_fields = ('unit_price_display', 'total_price_display')

    def unit_price_display(self, obj):
        return f'{obj.unit_price} ₸'
    unit_price_display.short_description = 'Цена за ед.'

    def total_price_display(self, obj):
        return f'{obj.total_price} ₸'
    total_price_display.short_description = 'Итого'


@admin.register(PromoCode)
class PromoCodeAdmin(ModelAdmin):
    list_display = (
        'id',
        'code',
        'discount_badge',
        'valid_from',
        'valid_to',
        'usage_display',
        'active',
    )
    list_display_links = ('id', 'code')
    search_fields = ('code',)
    list_filter = ('active', 'discount_type', 'valid_from', 'valid_to')
    list_editable = ('active',)
    ordering = ('-created_at',)

    def discount_badge(self, obj):
        val = f"{obj.discount_value}%" if obj.discount_type == 'percent' else f"{obj.discount_value} ₸"
        bg = "#2563EB" if obj.discount_type == 'percent' else "#059669"
        return format_html(
            '<span style="background:{}; color:#fff; padding:3px 8px; border-radius:12px; font-weight:bold; font-size:11px;">{}</span>',
            bg,
            val
        )
    discount_badge.short_description = 'Скидка'

    def usage_display(self, obj):
        max_u = obj.max_uses if obj.max_uses is not None else '∞'
        return f"{obj.current_uses} / {max_u}"
    usage_display.short_description = 'Использований'


@admin.register(Cart)
class CartAdmin(ModelAdmin):
    list_display = (
        'id',
        'owner_display',
        'store',
        'promo_display',
        'original_total_display',
        'discount_display',
        'total_price_display',
        'updated_at',
    )
    list_display_links = ('id', 'owner_display')
    search_fields = ('session_key', 'user__username', 'store__name', 'promo_code__code')
    list_filter = ('store', 'promo_code', 'updated_at')
    list_select_related = ('user', 'store', 'promo_code')
    inlines = [CartItemInline]

    def owner_display(self, obj):
        return obj.user.username if obj.user else f'Анонимная сессия ({obj.session_key[:8]}...)'
    owner_display.short_description = 'Владелец'

    def promo_display(self, obj):
        return obj.promo_code.code if obj.promo_code else '—'
    promo_display.short_description = 'Промокод'

    def original_total_display(self, obj):
        return f'{obj.original_total} ₸'
    original_total_display.short_description = 'Сумма без скидки'

    def discount_display(self, obj):
        return f'-{obj.discount_amount} ₸' if obj.discount_amount > 0 else '0 ₸'
    discount_display.short_description = 'Скидка'

    def total_price_display(self, obj):
        return f'{obj.total_price} ₸'
    total_price_display.short_description = 'Итого к оплате'



@admin.register(CartItem)
class CartItemAdmin(ModelAdmin):
    list_display = ('id', 'cart', 'product', 'quantity', 'unit_price_display', 'total_price_display', 'updated_at')
    list_display_links = ('id', 'product')
    search_fields = ('product__name', 'product__sku', 'cart__session_key')
    list_filter = ('cart__store', 'product__is_weight')
    list_select_related = ('cart', 'cart__store', 'product')

    def unit_price_display(self, obj):
        return f'{obj.unit_price} ₸'
    unit_price_display.short_description = 'Цена'

    def total_price_display(self, obj):
        return f'{obj.total_price} ₸'
    total_price_display.short_description = 'Сумма'


class OrderItemInline(TabularInline):
    model = OrderItem
    extra = 0
    fields = ('product', 'quantity', 'price_at_moment', 'total_price_display')
    readonly_fields = ('product', 'quantity', 'price_at_moment', 'total_price_display')

    def total_price_display(self, obj):
        return f'{obj.total_price} ₸'
    total_price_display.short_description = 'Сумма'


class PaymentTransactionInline(TabularInline):
    model = PaymentTransaction
    extra = 0
    fields = ('id', 'payment_system', 'amount', 'status', 'external_id', 'created_at')
    readonly_fields = ('id', 'payment_system', 'amount', 'status', 'external_id', 'created_at')
    can_delete = False


@admin.register(PaymentTransaction)
class PaymentTransactionAdmin(ModelAdmin):
    list_display = (
        'id',
        'order_link',
        'payment_system_badge',
        'amount_display',
        'status_badge',
        'external_id',
        'created_at',
    )
    list_display_links = ('id', 'order_link')
    list_filter = ('payment_system', 'status', 'created_at')
    search_fields = (
        'id',
        'external_id',
        'order__id',
        'order__client_name',
        'order__client_phone',
    )
    list_select_related = ('order',)
    readonly_fields = ('created_at', 'updated_at', 'payload_pretty')

    def order_link(self, obj):
        return f"Заказ #{obj.order_id} ({obj.order.client_name})"
    order_link.short_description = 'Заказ'

    def payment_system_badge(self, obj):
        colors = {
            'kaspi': '#DE2919',  # Kaspi Red
            'halyk': '#008A38',  # Halyk Green
            'cash': '#4B5563',   # Gray
        }
        color = colors.get(obj.payment_system, '#3B82F6')
        return format_html(
            '<span style="background:{}; color:#fff; padding:3px 8px; border-radius:12px; font-weight:bold; font-size:11px;">{}</span>',
            color,
            obj.get_payment_system_display()
        )
    payment_system_badge.short_description = 'Система'

    def amount_display(self, obj):
        return f"{obj.amount} ₸"
    amount_display.short_description = 'Сумма'

    def status_badge(self, obj):
        colors = {
            'success': '#10B981',  # Green
            'pending': '#F59E0B',  # Amber
            'failed': '#EF4444',   # Red
        }
        color = colors.get(obj.status, '#6B7280')
        return format_html(
            '<span style="background:{}; color:#fff; padding:3px 8px; border-radius:12px; font-weight:bold; font-size:11px;">{}</span>',
            color,
            obj.get_status_display()
        )
    status_badge.short_description = 'Статус'

    def payload_pretty(self, obj):
        if obj.payload:
            pretty = json.dumps(obj.payload, ensure_ascii=False, indent=2)
            return format_html('<pre style="background:#f8fafc; padding:12px; border-radius:8px; max-height:400px; overflow:auto;">{}</pre>', pretty)
        return '—'
    payload_pretty.short_description = 'JSON данные банка'


@admin.register(Order)
class OrderAdmin(ModelAdmin):
    list_display = (
        'id',
        'client_name',
        'client_phone',
        'store',
        'total_amount_display',
        'applied_bonuses',
        'accrued_bonuses',
        'items_count',
        'manager',
        'status',
        'created_at',
    )
    list_display_links = ('id', 'client_name')
    list_filter = ('status', 'manager', 'store', 'created_at')
    search_fields = ('id', 'client_name', 'client_phone', 'delivery_address', 'cart_session', 'manager__username')
    list_select_related = ('store', 'user', 'manager')
    list_editable = ('status',)
    inlines = [OrderItemInline, PaymentTransactionInline]
    readonly_fields = ('total_amount', 'created_at', 'updated_at')
    ordering = ('-created_at',)

    def total_amount_display(self, obj):
        return f'{obj.total_amount} ₸'
    total_amount_display.short_description = 'Сумма заказа'


@admin.register(OrderItem)
class OrderItemAdmin(ModelAdmin):
    list_display = ('id', 'order', 'product', 'quantity', 'price_at_moment', 'total_price_display')
    list_display_links = ('id', 'order')
    search_fields = ('order__id', 'product__name', 'product__sku')
    list_filter = ('order__status', 'order__store')
    list_select_related = ('order', 'product')

    def total_price_display(self, obj):
        return f'{obj.total_price} ₸'
    total_price_display.short_description = 'Сумма'


@admin.register(Review)
class ReviewAdmin(ModelAdmin):
    list_display = (
        'id',
        'product_link',
        'user',
        'rating_stars',
        'text_preview',
        'is_approved',
        'created_at',
    )
    list_display_links = ('id', 'product_link')
    list_filter = ('is_approved', 'rating', 'created_at')
    search_fields = ('text', 'product__name', 'user__username', 'user__first_name', 'user__phone')
    list_select_related = ('product', 'user')
    list_editable = ('is_approved',)
    ordering = ('-created_at',)

    def product_link(self, obj):
        return f"{obj.product.name} [ID:{obj.product.id}]"
    product_link.short_description = 'Товар'

    def rating_stars(self, obj):
        stars = '★' * obj.rating + '☆' * (5 - obj.rating)
        return format_html('<span style="color:#F59E0B; font-size:14px; letter-spacing:1px;">{}</span>', stars)
    rating_stars.short_description = 'Рейтинг'

    def text_preview(self, obj):
        if len(obj.text) > 60:
            return f"{obj.text[:60]}..."
        return obj.text
    text_preview.short_description = 'Текст отзыва'



