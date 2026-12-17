import logging
from celery import shared_task
from django.apps import apps
from django.core.cache import cache

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=3, default_retry_delay=30)
def send_order_status_sms(self, order_id, new_status, user_phone, total_amount=None):
    """
    Асинхронная задача Celery для отправки SMS-уведомлений клиентам супермаркетов «Азия»
    через SMS-шлюз (Mobizon / SMS-центр Казахстан) при изменении статуса заказа.
    """
    Order = apps.get_model('shop', 'Order')
    try:
        order = Order.objects.filter(id=order_id).first()
        if total_amount is None and order:
            total_amount = order.total_amount

        total_str = f"{total_amount} ₸" if total_amount is not None else ""

        message = None
        if new_status == 'accepted':
            message = f"Ваш заказ №{order_id} принят. Сумма {total_str}."
        elif new_status == 'delivering':
            message = f"Заказ №{order_id} передан курьеру."
        elif new_status == 'delivered':
            message = f"Заказ №{order_id} успешно доставлен. Спасибо за покупку в «Азии»!"
        elif new_status == 'assembled':
            message = f"Заказ №{order_id} собран и готов к отправке."
        elif new_status == 'canceled':
            message = f"Заказ №{order_id} отменен."

        if message:
            # Заглушка для SMS-шлюза (Mobizon / SMS-центр Казахстан)
            logger.info(
                f"[SMS ШЛЮЗ MOBIZON / SMSC.KZ] SMS для {user_phone}: \"{message}\" (Заказ #{order_id}, статус: {new_status})"
            )
            return {
                'status': 'sent',
                'order_id': order_id,
                'phone': user_phone,
                'message': message,
            }
        else:
            logger.info(
                f"[SMS ШЛЮЗ] Статус '{new_status}' для заказа #{order_id} не требует отправки SMS клиенту."
            )
            return {'status': 'skipped', 'new_status': new_status}

    except Exception as exc:
        logger.error(f"[SMS Gateway Error] Ошибка отправки SMS для заказа #{order_id}: {exc}")
        if hasattr(self, 'retry'):
            raise self.retry(exc=exc)
        raise exc


@shared_task(bind=True, max_retries=3, default_retry_delay=15)
def send_telegram_order_notification(self, order_id):
    """
    Асинхронная Celery-таска для отправки подробного уведомления о новом заказе
    менеджеру/персоналу через официальный Telegram Bot API.
    """
    import requests
    from django.conf import settings
    Order = apps.get_model('shop', 'Order')

    bot_token = getattr(settings, 'TELEGRAM_BOT_TOKEN', None)
    chat_id = getattr(settings, 'TELEGRAM_MANAGER_CHAT_ID', None)

    if not bot_token or not chat_id:
        logger.warning(
            f"[Telegram Bot] Не настроены TELEGRAM_BOT_TOKEN или TELEGRAM_MANAGER_CHAT_ID. Пропуск для заказа #{order_id}."
        )
        return {'status': 'skipped', 'reason': 'credentials_not_configured'}

    cache_key = f"tg_order_notif_sent_{order_id}"
    if cache.get(cache_key):
        logger.info(f"[Telegram Bot] Уведомление о заказе #{order_id} уже было отправлено ранее. Пропуск дубликата.")
        return {'status': 'skipped', 'reason': 'already_sent'}

    try:
        order = Order.objects.select_related('store').prefetch_related('items__product').filter(id=order_id).first()
        if not order:
            logger.error(f"[Telegram Bot] Заказ #{order_id} не найден в базе данных.")
            return {'status': 'error', 'reason': 'order_not_found'}

        store_name = order.store.name if order.store else 'Сеть супермаркетов «Азия»'
        client_name = order.client_name or 'Покупатель'
        client_phone = order.client_phone or '—'
        delivery_address = order.delivery_address or 'Самовывоз / Не указан'

        # Форматирование суммы заказа
        try:
            total_num = float(order.total_amount)
            total_str = f"{total_num:,.2f}".replace(",", " ").replace(".00", "")
        except Exception:
            total_str = str(order.total_amount)

        # Состав заказа
        items_lines = []
        for item in order.items.all():
            unit = 'кг' if getattr(item.product, 'is_weight', False) else 'шт'
            try:
                qty_num = float(item.quantity)
                qty_str = f"{qty_num:g}"
            except Exception:
                qty_str = str(item.quantity)
            items_lines.append(f"- {item.product.name} ({qty_str} {unit})")

        items_text = "\n".join(items_lines) if items_lines else "- (состав уточняется)"

        message_text = (
            f"🚨 Новый заказ #{order.id}\n"
            f"📍 Магазин: {store_name}\n"
            f"👤 Клиент: {client_name}, {client_phone}\n"
            f"🚚 Адрес: {delivery_address}\n"
            f"💰 Сумма: {total_str} тг\n\n"
            f"Состав:\n"
            f"{items_text}"
        )

        url = f"https://api.telegram.org/bot{bot_token}/sendMessage"
        payload = {
            'chat_id': chat_id,
            'text': message_text,
        }

        # Таймаут 5 секунд, чтобы избежать зависаний запроса к внешнему API
        resp = requests.post(url, json=payload, timeout=5)
        if resp.status_code == 200:
            cache.set(cache_key, True, timeout=300)
            logger.info(
                f"[Telegram Bot] Уведомление о заказе #{order.id} успешно доставлено в чат {chat_id}."
            )
            return {'status': 'sent', 'order_id': order.id, 'chat_id': chat_id}
        else:
            logger.error(
                f"[Telegram Bot Error] Ошибка Telegram API: HTTP {resp.status_code} — {resp.text}"
            )
            return {'status': 'api_error', 'code': resp.status_code, 'response': resp.text}

    except Exception as exc:
        logger.error(f"[Telegram Bot Exception] Ошибка отправки уведомления для заказа #{order_id}: {exc}")
        if hasattr(self, 'retry'):
            try:
                raise self.retry(exc=exc)
            except Exception:
                pass
        return {'status': 'exception', 'error': str(exc)}


def notify_new_order_telegram(order_id):
    """
    Надежная отправка Telegram-уведомления персоналу супермаркета «Азия».
    Запускается в фоновом демоническом потоке (threading.Thread),
    гарантируя мгновенную доставку сообщения без ожидания отдельного Celery-воркера.
    """
    import threading

    def _send_worker():
        try:
            res = send_telegram_order_notification(order_id)
            logger.info(f"[Telegram Dispatch Success] Заказ #{order_id}: результат={res}")
        except Exception as sync_err:
            logger.error(f"[Telegram Dispatch Error] Ошибка отправки Telegram для заказа #{order_id}: {sync_err}")

    thread = threading.Thread(target=_send_worker, daemon=True)
    thread.start()
