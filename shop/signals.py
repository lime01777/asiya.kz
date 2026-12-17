import logging
from django.core.cache import cache
from django.db import transaction
from django.db.models.signals import post_save, post_delete, pre_save
from django.dispatch import receiver
from .models import StoreStock, Product, Category, Order
from .tasks import send_order_status_sms, notify_new_order_telegram

logger = logging.getLogger(__name__)


@receiver(post_save, sender=StoreStock)
@receiver(post_delete, sender=StoreStock)
def invalidate_store_stock_cache(sender, instance, **kwargs):
    """
    Инвалидация (очистка) кэша страниц каталога товаров и категорий
    при любых изменениях цен или остатков в StoreStock.
    """
    try:
        cache.clear()
        logger.info(
            f"[Cache Invalidation] Кэш успешно очищен при изменении StoreStock #{instance.id} "
            f"(Филиал #{instance.store_id}, Товар #{instance.product_id}, Цена: {instance.price} ₸, Остаток: {instance.stock})"
        )
    except Exception as e:
        logger.error(f"[Cache Invalidation] Ошибка при очистке кэша: {e}")


@receiver(post_save, sender=Product)
@receiver(post_delete, sender=Product)
def invalidate_product_cache(sender, instance, **kwargs):
    """
    Инвалидация кэша каталога при изменении или удалении товара.
    """
    try:
        cache.clear()
        logger.info(f"[Cache Invalidation] Кэш очищен при изменении товара #{instance.id} ({instance.name})")
    except Exception as e:
        logger.error(f"[Cache Invalidation] Ошибка при очистке кэша: {e}")


@receiver(post_save, sender=Category)
@receiver(post_delete, sender=Category)
def invalidate_category_cache(sender, instance, **kwargs):
    """
    Инвалидация кэша каталога при изменении структуры или названий категорий.
    """
    try:
        cache.clear()
        logger.info(f"[Cache Invalidation] Кэш очищен при изменении категории #{instance.id} ({instance.name})")
    except Exception as e:
        logger.error(f"[Cache Invalidation] Ошибка при очистке кэша: {e}")


@receiver(pre_save, sender=Order)
def order_pre_save_status_tracker(sender, instance, **kwargs):
    """
    Отслеживаем изменение статуса заказа перед сохранением в БД.
    """
    if instance.pk:
        orig = Order.objects.filter(pk=instance.pk).values('status').first()
        instance._old_status = orig['status'] if orig else None
    else:
        instance._old_status = None


@receiver(post_save, sender=Order)
def order_post_save_status_notification(sender, instance, created, **kwargs):
    """
    При изменении поля status в модели Order отправляем асинхронную Celery-таску в фон.
    """
    old_status = getattr(instance, '_old_status', None)
    new_status = instance.status

    # При изменении статуса заказа отправляем SMS клиенту
    status_changed = (old_status is not None and old_status != new_status)
    if (status_changed or (created and new_status in ('accepted', 'delivering'))) and instance.client_phone:
        try:
            send_order_status_sms.delay(instance.id, new_status, instance.client_phone, str(instance.total_amount))
            logger.info(
                f"[Order Status Changed] Отправлена Celery-таска send_order_status_sms "
                f"для заказа #{instance.id} (статус '{old_status}' -> '{new_status}', телефон: {instance.client_phone})"
            )
        except Exception as e:
            logger.error(
                f"[Order Signal Error] Не удалось поставить Celery-таску в очередь для заказа #{instance.id}: {e}"
            )

    # При создании любого нового заказа уведомляем персонал в Telegram (после фиксации транзакции с товарами)
    if created:
        try:
            transaction.on_commit(lambda: notify_new_order_telegram(instance.id))
            logger.info(f"[Order Created] Запланировано Telegram-уведомление для заказа #{instance.id}.")
        except Exception as tg_err:
            logger.error(f"[Order Created Telegram Error] Ошибка планирования уведомления: {tg_err}")

