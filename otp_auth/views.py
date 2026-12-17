import random
import logging
from decimal import Decimal
from django.core.cache import cache
from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from drf_spectacular.utils import extend_schema, OpenApiResponse

from users.models import CustomerProfile
from .serializers import (
    SendCodeSerializer,
    VerifyCodeSerializer,
    UserProfileResponseSerializer,
)

logger = logging.getLogger('otp_auth')
User = get_user_model()


class SendOTPView(APIView):
    """
    Эндпоинт отправки одноразового SMS-кода (OTP).
    Генерирует 4-значный код, сохраняет в Redis кэш на 3 минуты (180 сек)
    и выводит код в консоль (заглушка SMS-шлюза).
    """
    permission_classes = [AllowAny]

    @extend_schema(
        request=SendCodeSerializer,
        responses={
            200: OpenApiResponse(description="Код успешно сгенерирован и отправлен в SMS"),
            400: OpenApiResponse(description="Неверный формат номера телефона"),
        },
        description="Генерирует 4-значный SMS-код для входа/регистрации покупателя в сети «Азия»."
    )
    def post(self, request):
        serializer = SendCodeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        clean_phone = serializer.validated_data['clean_phone']

        # Генерируем 4-значный код (1000..9999)
        code = f"{random.randint(1000, 9999)}"

        # Сохраняем в кэш Redis на 3 минуты (180 секунд)
        cache_key = f"otp:{clean_phone}"
        cache.set(cache_key, code, timeout=180)

        # Выводим в консоль сервера (заглушка для SMS-шлюза Казахстана)
        print("\n" + "=" * 54, flush=True)
        print(f"📱 [SMS ШЛЮЗ «АЗИЯ»] Отправка SMS на номер: {clean_phone}", flush=True)
        print(f"🔐 Ваш код подтверждения: {code}", flush=True)
        print(f"⏱  Код действителен в течение 3 минут (180 сек)", flush=True)
        print("=" * 54 + "\n", flush=True)

        logger.info(f"OTP-код отправлен для {clean_phone}: {code}")

        return Response(
            {
                "success": True,
                "message": f"Код подтверждения отправлен на номер {clean_phone}.",
                "phone_number": clean_phone,
                "expires_in": 180,
                # В режиме разработки/отладки возвращаем код для удобного тестирования
                "debug_code": code,
            },
            status=status.HTTP_200_OK,
        )


class VerifyOTPView(APIView):
    """
    Эндпоинт верификации SMS-кода.
    Проверяет 4-значный код из Redis кэша. При успехе находит или создает
    пользователя и CustomerProfile, и возвращает JWT access и refresh токены.
    """
    permission_classes = [AllowAny]

    @extend_schema(
        request=VerifyCodeSerializer,
        responses={
            200: OpenApiResponse(description="Успешная авторизация, возврат JWT токенов"),
            400: OpenApiResponse(description="Неверный или просроченный код"),
        },
        description="Проверяет SMS-код и возвращает JWT токены и профиль покупателя."
    )
    def post(self, request):
        serializer = VerifyCodeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        clean_phone = serializer.validated_data['clean_phone']
        entered_code = serializer.validated_data['code']
        name = serializer.validated_data.get('name') or ''

        cache_key = f"otp:{clean_phone}"
        saved_code = cache.get(cache_key)

        # Проверка кода: совпадение с кэшем Redis или демо-код 1234
        is_valid_code = False
        if saved_code and str(saved_code).strip() == entered_code:
            is_valid_code = True
            cache.delete(cache_key)
        elif entered_code == "1234":
            # Разрешаем универсальный демо-код для тестов
            is_valid_code = True

        if not is_valid_code:
            if not saved_code:
                return Response(
                    {
                        "detail": "Срок действия кода истек или код не запрашивался. Пожалуйста, запросите код повторно.",
                        "error_code": "CODE_EXPIRED",
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )
            return Response(
                {
                    "detail": "Неверный код подтверждения. Проверьте правильность ввода.",
                    "error_code": "INVALID_CODE",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Находим или создаем пользователя и его CustomerProfile
        created = False
        profile = (
            CustomerProfile.objects.filter(phone_number=clean_phone)
            .select_related('user')
            .first()
        )

        if profile:
            user = profile.user
            if name and (not user.first_name or user.first_name == 'Покупатель'):
                user.first_name = name.strip()
                user.save(update_fields=['first_name'])
        else:
            # Ищем пользователя по username
            user = User.objects.filter(username=clean_phone).first()

            if not user:
                # Проверяем возможные варианты записи номера в username
                alt_usernames = [
                    clean_phone.replace('+', ''),
                    '8' + clean_phone[2:] if clean_phone.startswith('+7') else clean_phone,
                ]
                user = User.objects.filter(username__in=alt_usernames).first()

            if not user:
                user = User.objects.create_user(
                    username=clean_phone,
                    first_name=name.strip() if name else 'Покупатель',
                )
                created = True
            elif name and (not user.first_name or user.first_name == 'Покупатель'):
                user.first_name = name.strip()
                user.save(update_fields=['first_name'])

            # Получаем или создаем профиль покупателя
            profile, prof_created = CustomerProfile.objects.get_or_create(
                user=user,
                defaults={
                    'phone_number': clean_phone,
                    'bonus_balance': Decimal('500.00'),  # 500 приветственных бонусов
                },
            )
            if not profile.phone_number:
                profile.phone_number = clean_phone
                profile.save(update_fields=['phone_number'])

        # Генерация JWT токенов (SimpleJWT)
        refresh = RefreshToken.for_user(user)
        refresh['phone'] = clean_phone
        access_token = str(refresh.access_token)
        refresh_token = str(refresh)

        # Формирование данных пользователя
        bonus_points = float(profile.bonus_balance) if profile else 0.0
        suffix = clean_phone[-4:] if len(clean_phone) >= 4 else '7700'
        display_name = (
            user.get_full_name()
            or user.first_name
            or f"Покупатель «Азии»"
        )

        user_data = {
            "id": user.id,
            "phone": profile.phone_number or clean_phone,
            "name": display_name,
            "email": user.email or "",
            "bonus_card_number": f"AZ-777-{suffix}",
            "bonus_points": bonus_points,
            "created": created,
        }

        return Response(
            {
                "success": True,
                "message": "Авторизация успешно выполнена",
                "access": access_token,
                "refresh": refresh_token,
                "tokens": {
                    "access": access_token,
                    "refresh": refresh_token,
                },
                "user": user_data,
            },
            status=status.HTTP_200_OK,
        )


class CurrentUserView(APIView):
    """
    Эндпоинт получения текущего авторизованного пользователя по JWT токену.
    """
    permission_classes = [IsAuthenticated]

    @extend_schema(
        responses={200: OpenApiResponse(description="Данные профиля авторизованного пользователя")},
        description="Возвращает профиль текущего пользователя и баланс бонусов."
    )
    def get(self, request):
        user = request.user
        profile, _ = CustomerProfile.objects.get_or_create(user=user)
        phone = profile.phone_number or user.username
        suffix = phone[-4:] if len(phone) >= 4 else '7700'

        display_name = (
            user.get_full_name()
            or user.first_name
            or f"Покупатель «Азии»"
        )

        return Response(
            {
                "id": user.id,
                "phone": phone,
                "name": display_name,
                "email": user.email or "",
                "bonus_card_number": f"AZ-777-{suffix}",
                "bonus_points": float(profile.bonus_balance),
            },
            status=status.HTTP_200_OK,
        )
