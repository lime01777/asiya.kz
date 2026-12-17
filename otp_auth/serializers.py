import re
from rest_framework import serializers
from django.contrib.auth import get_user_model
from users.models import CustomerProfile

User = get_user_model()


def normalize_phone_number(raw_phone: str) -> str:
    """
    Приводит любой введенный казахстанский номер телефона к стандартному формату +7XXXXXXXXXX.
    Примеры:
    - '+7 (777) 123-45-67' -> '+77771234567'
    - '87771234567'        -> '+77771234567'
    - '7771234567'         -> '+77771234567'
    """
    if not raw_phone:
        raise serializers.ValidationError('Номер телефона обязателен для заполнения.')

    digits = re.sub(r'\D', '', str(raw_phone))

    if len(digits) == 10:
        return f'+7{digits}'
    elif len(digits) == 11:
        if digits.startswith('8'):
            return f'+7{digits[1:]}'
        elif digits.startswith('7'):
            return f'+7{digits[1:]}'
        else:
            return f'+{digits}'
    elif len(digits) > 11 and digits.startswith('7'):
        return f'+{digits[:11]}'

    raise serializers.ValidationError('Некорректный номер телефона. Введите 10 или 11 цифр (Казахстан).')


class SendCodeSerializer(serializers.Serializer):
    phone_number = serializers.CharField(
        required=False,
        help_text='Номер телефона в любом формате (например +7 (777) 123-45-67)'
    )
    phone = serializers.CharField(
        required=False,
        help_text='Алиас для поля phone_number'
    )

    def validate(self, attrs):
        raw_phone = attrs.get('phone_number') or attrs.get('phone')
        if not raw_phone:
            raise serializers.ValidationError({'phone_number': 'Укажите номер телефона.'})
        attrs['clean_phone'] = normalize_phone_number(raw_phone)
        return attrs


class VerifyCodeSerializer(serializers.Serializer):
    phone_number = serializers.CharField(
        required=False,
        help_text='Номер телефона'
    )
    phone = serializers.CharField(
        required=False,
        help_text='Алиас для phone_number'
    )
    code = serializers.CharField(
        required=True,
        min_length=4,
        max_length=6,
        help_text='4-значный SMS-код подтверждения'
    )
    name = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=150,
        help_text='Имя пользователя (при первой регистрации)'
    )
    address = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=255,
        help_text='Адрес доставки'
    )
    email = serializers.EmailField(
        required=False,
        allow_blank=True,
        help_text='Электронная почта'
    )

    def validate(self, attrs):
        raw_phone = attrs.get('phone_number') or attrs.get('phone')
        if not raw_phone:
            raise serializers.ValidationError({'phone_number': 'Укажите номер телефона.'})
        attrs['clean_phone'] = normalize_phone_number(raw_phone)
        attrs['code'] = str(attrs['code']).strip()
        return attrs


class UserProfileResponseSerializer(serializers.ModelSerializer):
    phone = serializers.SerializerMethodField()
    bonus_points = serializers.SerializerMethodField()
    bonus_card_number = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'email', 'phone', 'bonus_points', 'bonus_card_number']

    def get_phone(self, obj):
        profile = getattr(obj, 'profile', None)
        return (profile and profile.phone_number) or obj.username

    def get_bonus_points(self, obj):
        profile = getattr(obj, 'profile', None)
        return float(profile.bonus_balance) if profile else 0.0

    def get_bonus_card_number(self, obj):
        profile = getattr(obj, 'profile', None)
        phone = (profile and profile.phone_number) or obj.username
        clean = re.sub(r'\D', '', phone)
        suffix = clean[-4:] if len(clean) >= 4 else '7700'
        return f'AZ-777-{suffix}'
