from django.contrib import admin
from unfold.admin import ModelAdmin
from .models import CustomerProfile, Favorite


@admin.register(CustomerProfile)
class CustomerProfileAdmin(ModelAdmin):
    list_display = ('user', 'phone_number', 'bonus_balance', 'created_at', 'updated_at')
    search_fields = ('user__username', 'user__first_name', 'phone_number')
    list_filter = ('created_at',)
    readonly_fields = ('created_at', 'updated_at')


@admin.register(Favorite)
class FavoriteAdmin(ModelAdmin):
    list_display = ('user', 'product', 'created_at')
    search_fields = ('user__username', 'product__name', 'product__sku')
    list_filter = ('created_at',)
    readonly_fields = ('created_at',)
