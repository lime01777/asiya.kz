from decimal import Decimal
from django.contrib.auth import get_user_model, password_validation
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers
from .models import CustomerProfile, Favorite
from shop.serializers import ProductCatalogSerializer

User = get_user_model()


class CustomerProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomerProfile
        fields = ['phone_number', 'address', 'bonus_balance', 'created_at', 'updated_at']
        read_only_fields = ['bonus_balance', 'created_at', 'updated_at']


class UserProfileSerializer(serializers.ModelSerializer):
    """
    Сериализатор профиля пользователя с балансом бонусов
    """
    phone_number = serializers.CharField(required=False, allow_blank=True)
    address = serializers.CharField(required=False, allow_blank=True)
    bonus_balance = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    name = serializers.CharField(source='first_name', required=False, allow_blank=True)

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'name',
            'first_name',
            'last_name',
            'email',
            'phone_number',
            'address',
            'bonus_balance',
            'date_joined',
        ]
        read_only_fields = ['id', 'username', 'bonus_balance', 'date_joined']

    def to_representation(self, instance):
        data = super().to_representation(instance)
        profile, _ = CustomerProfile.objects.get_or_create(user=instance)
        data['phone_number'] = profile.phone_number
        data['address'] = profile.address
        data['bonus_balance'] = str(profile.bonus_balance)
        data['bonus_points'] = float(profile.bonus_balance)
        return data

    def update(self, instance, validated_data):
        # Поддержка обновления имени, email, адреса и телефона
        request_data = self.context.get('request').data if self.context.get('request') else {}
        phone_number = request_data.get('phone_number') or request_data.get('phone')
        address = request_data.get('address')
        name = validated_data.get('first_name') or request_data.get('name')

        if name is not None:
            instance.first_name = name.strip()
        if 'last_name' in validated_data:
            instance.last_name = validated_data['last_name'].strip()
        if 'email' in validated_data:
            instance.email = validated_data['email'].strip()

        instance.save()

        profile, _ = CustomerProfile.objects.get_or_create(user=instance)
        profile_update_fields = []
        if phone_number is not None:
            profile.phone_number = str(phone_number).strip()
            profile_update_fields.append('phone_number')
        if address is not None:
            profile.address = str(address).strip()
            profile_update_fields.append('address')

        if profile_update_fields:
            profile_update_fields.append('updated_at')
            profile.save(update_fields=profile_update_fields)

        return instance


class ChangePasswordSerializer(serializers.Serializer):
    """
    Сериализатор смены пароля пользователя
    """
    old_password = serializers.CharField(
        required=True,
        write_only=True,
        style={'input_type': 'password'},
        help_text='Текущий пароль учетной записи'
    )
    new_password = serializers.CharField(
        required=True,
        write_only=True,
        style={'input_type': 'password'},
        help_text='Новый надежный пароль'
    )

    def validate_old_password(self, value):
        user = self.context['request'].user
        if user.has_usable_password() and not user.check_password(value):
            raise serializers.ValidationError('Текущий пароль указан неверно.')
        return value

    def validate_new_password(self, value):
        user = self.context['request'].user
        try:
            password_validation.validate_password(value, user)
        except DjangoValidationError as e:
            raise serializers.ValidationError(list(e.messages))
        return value

    def save(self, **kwargs):
        user = self.context['request'].user
        new_password = self.validated_data['new_password']
        user.set_password(new_password)
        user.save()
        return user


class FavoriteSerializer(serializers.ModelSerializer):
    """
    Сериализатор избранного товара с подробностями Product
    """
    product = ProductCatalogSerializer(read_only=True)
    product_id = serializers.IntegerField(source='product.id', read_only=True)

    class Meta:
        model = Favorite
        fields = ['id', 'product_id', 'product', 'created_at']
        read_only_fields = ['id', 'product_id', 'product', 'created_at']
