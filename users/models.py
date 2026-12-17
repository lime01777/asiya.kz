from decimal import Decimal
from django.conf import settings
from django.db import models


class CustomerProfile(models.Model):
    """
    Профиль покупателя и баланс бонусной программы «Азия Бонус»
    """
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='profile',
        verbose_name='Пользователь'
    )
    phone_number = models.CharField(
        'Номер телефона',
        max_length=32,
        blank=True,
        help_text='Контактный номер телефона покупателя'
    )
    address = models.CharField(
        'Адрес доставки',
        max_length=500,
        blank=True,
        default='',
        help_text='Сохраненный адрес доставки покупателя'
    )
    bonus_balance = models.DecimalField(
        'Бонусный баланс',
        max_digits=12,
        decimal_places=2,
        default=Decimal('0.00'),
        help_text='Баланс накопительных бонусов (1 бонус = 1 ₸)'
    )
    created_at = models.DateTimeField('Дата создания', auto_now_add=True)
    updated_at = models.DateTimeField('Дата обновления', auto_now=True)

    class Meta:
        verbose_name = 'Профиль покупателя'
        verbose_name_plural = 'Профили покупателей'
        ordering = ['-created_at']

    def __str__(self):
        phone = self.phone_number or self.user.username
        return f'Профиль: {phone} (Баланс: {self.bonus_balance} бонусов)'


class Favorite(models.Model):
    """
    Избранные товары покупателя
    """
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='favorites',
        verbose_name='Пользователь'
    )
    product = models.ForeignKey(
        'shop.Product',
        on_delete=models.CASCADE,
        related_name='favorites',
        verbose_name='Товар'
    )
    created_at = models.DateTimeField('Дата добавления', auto_now_add=True)

    class Meta:
        verbose_name = 'Избранное'
        verbose_name_plural = 'Избранные товары'
        unique_together = ('user', 'product')
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.user.username} -> {self.product.name}'
