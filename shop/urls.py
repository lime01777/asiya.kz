from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    StoreListView,
    CategoryListView,
    CategoryViewSet,
    ProductListView,
    ProductDetailView,
    ProductViewSet,
    CartDetailView,
    CartAddView,
    CartUpdateView,
    CartRemoveView,
    CartApplyPromoView,
    CartSwitchStoreView,
    CartClearView,
    ProductReviewListCreateView,
    OrderCheckoutView,
    OrderPayQrView,
    OrderMockSuccessView,
    UserOrderListView,
    UserOrderDetailView,
    AuthSendCodeView,
    AuthVerifyRegisterView,
    SearchSuggestView,
    PaymentWebhookCallbackView,
)

router = DefaultRouter()
router.register(r'catalog/categories', CategoryViewSet, basename='catalog-categories')
router.register(r'catalog/products', ProductViewSet, basename='catalog-products')

urlpatterns = [
    # Умный поиск товаров (автокомплит / подсказки)
    path('search/suggest/', SearchSuggestView.as_view(), name='search-suggest'),

    # Авторизация и регистрация
    path('auth/send-code/', AuthSendCodeView.as_view(), name='auth-send-code'),
    path('auth/verify/', AuthVerifyRegisterView.as_view(), name='auth-verify'),

    # Каталог и филиалы
    path('stores/', StoreListView.as_view(), name='store-list'),
    path('categories/', CategoryListView.as_view(), name='category-list'),
    path('products/', ProductListView.as_view(), name='product-list'),
    path('products/<int:pk>/', ProductDetailView.as_view(), name='product-detail'),
    path('', include(router.urls)),

    # Корзина
    path('cart/', CartDetailView.as_view(), name='cart-detail'),
    path('cart/add/', CartAddView.as_view(), name='cart-add'),
    path('cart/update/<int:pk>/', CartUpdateView.as_view(), name='cart-update'),
    path('cart/remove/<int:pk>/', CartRemoveView.as_view(), name='cart-remove'),
    path('cart/clear/', CartClearView.as_view(), name='cart-clear'),
    path('cart/switch-store/', CartSwitchStoreView.as_view(), name='cart-switch-store'),
    path('cart/apply-promo/', CartApplyPromoView.as_view(), name='cart-apply-promo'),

    # Отзывы о товарах
    path('products/<int:id>/reviews/', ProductReviewListCreateView.as_view(), name='product-reviews-by-id'),
    path('products/<int:pk>/reviews/', ProductReviewListCreateView.as_view(), name='product-reviews'),

    # Заказы и оплата
    path('orders/', UserOrderListView.as_view(), name='user-order-list'),
    path('orders/checkout/', OrderCheckoutView.as_view(), name='order-checkout'),
    path('orders/<int:order_id>/', UserOrderDetailView.as_view(), name='user-order-detail'),
    path('orders/<int:order_id>/pay-qr/', OrderPayQrView.as_view(), name='order-pay-qr'),
    path('orders/<int:order_id>/mock-success/', OrderMockSuccessView.as_view(), name='order-mock-success'),

    # Платежные вебхуки (Kaspi Pay / Halyk)
    path('webhooks/payment/callback/', PaymentWebhookCallbackView.as_view(), name='payment-webhook-callback'),
]
