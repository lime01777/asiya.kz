from django.urls import path
from views.manager import (
    ManagerOrderListView,
    ManagerOrderDetailView,
    ManagerOrderStatusUpdateView,
    ManagerOrderAssignView,
    ManagerLoginView,
    ManagerProductListView,
    ManagerProductDetailView,
    Manager1CSyncView,
)

urlpatterns = [
    path('login/', ManagerLoginView.as_view(), name='manager-login'),
    path('orders/', ManagerOrderListView.as_view(), name='manager-order-list'),
    path('orders/<int:id>/', ManagerOrderDetailView.as_view(), name='manager-order-detail'),
    path('orders/<int:id>/status/', ManagerOrderStatusUpdateView.as_view(), name='manager-order-status'),
    path('orders/<int:id>/assign/', ManagerOrderAssignView.as_view(), name='manager-order-assign'),
    path('products/', ManagerProductListView.as_view(), name='manager-product-list'),
    path('products/<int:id>/', ManagerProductDetailView.as_view(), name='manager-product-detail'),
    path('sync-1c/', Manager1CSyncView.as_view(), name='manager-sync-1c'),
]
