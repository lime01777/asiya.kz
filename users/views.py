from rest_framework import status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.generics import ListAPIView
from django.shortcuts import get_object_or_404
from django.contrib.auth import update_session_auth_hash
from drf_spectacular.utils import extend_schema, OpenApiResponse, OpenApiParameter, OpenApiTypes

from shop.models import Product
from .models import CustomerProfile, Favorite
from .serializers import (
    UserProfileSerializer,
    ChangePasswordSerializer,
    FavoriteSerializer,
)


class UserProfileView(APIView):
    """
    Управление профилем авторизованного покупателя и просмотр бонусного баланса.
    """
    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(
        summary='Получение профиля текущего пользователя',
        description='Возвращает данные авторизованного покупателя (имя, телефон, email) и его актуальный бонусный баланс.',
        tags=['Пользователи и профиль'],
        responses={200: UserProfileSerializer}
    )
    def get(self, request):
        profile, _ = CustomerProfile.objects.get_or_create(user=request.user)
        serializer = UserProfileSerializer(request.user, context={'request': request})
        return Response(serializer.data, status=status.HTTP_200_OK)

    @extend_schema(
        summary='Обновление профиля пользователя',
        description='Позволяет обновить контактные данные: имя (first_name / name), фамилию, email и номер телефона (phone_number / phone).',
        tags=['Пользователи и профиль'],
        request=UserProfileSerializer,
        responses={200: UserProfileSerializer}
    )
    def patch(self, request):
        serializer = UserProfileSerializer(
            request.user,
            data=request.data,
            partial=True,
            context={'request': request}
        )
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ChangePasswordView(APIView):
    """
    Смена пароля учетной записи с обязательной проверкой текущего пароля.
    """
    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(
        summary='Смена пароля',
        description='Проверяет текущий пароль пользователя (old_password) и устанавливает новый надежный пароль (new_password).',
        tags=['Пользователи и профиль'],
        request=ChangePasswordSerializer,
        responses={
            200: OpenApiResponse(description='Пароль успешно обновлен'),
            400: OpenApiResponse(description='Ошибка валидации пароля или неверный старый пароль'),
        }
    )
    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            user = serializer.save()
            # Обновляем хэш сессии, чтобы пользователь не разлогинился
            update_session_auth_hash(request, user)
            return Response(
                {
                    'success': True,
                    'message': 'Пароль успешно изменен.'
                },
                status=status.HTTP_200_OK
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class FavoriteListView(ListAPIView):
    """
    Список избранных товаров текущего авторизованного пользователя.
    """
    serializer_class = FavoriteSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False) or not self.request.user.is_authenticated:
            return Favorite.objects.none()
        return Favorite.objects.filter(user=self.request.user).select_related(
            'product', 'product__category'
        ).prefetch_related('product__stocks')

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['store_id'] = self.request.query_params.get('store_id')
        return context

    @extend_schema(
        summary='Список избранных товаров',
        description='Возвращает все товары, добавленные покупателем в Избранное (с ценами выбранного филиала при указании ?store_id=).',
        tags=['Избранное'],
        parameters=[
            OpenApiParameter(
                name='store_id',
                type=OpenApiTypes.INT,
                location=OpenApiParameter.QUERY,
                required=False,
                description='ID филиала для вывода актуальной цены и остатка'
            )
        ],
        responses={200: FavoriteSerializer(many=True)}
    )
    def get(self, request, *args, **kwargs):
        return super().get(request, *args, **kwargs)


class FavoriteToggleView(APIView):
    """
    Добавление или удаление товара из списка избранного.
    """
    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(
        summary='Добавить / удалить товар из избранного (toggle)',
        description='Переключает статус избранного для указанного product_id: если товар уже в избранном — удаляет, если нет — добавляет.',
        tags=['Избранное'],
        request=None,
        responses={
            200: OpenApiResponse(
                description='Результат переключения',
                response={
                    'type': 'object',
                    'properties': {
                        'success': {'type': 'boolean'},
                        'product_id': {'type': 'integer'},
                        'product_name': {'type': 'string'},
                        'is_favorite': {'type': 'boolean'},
                        'message': {'type': 'string'},
                    }
                }
            )
        }
    )
    def post(self, request, product_id):
        product = get_object_or_404(Product, id=product_id)
        fav = Favorite.objects.filter(user=request.user, product=product).first()

        if fav:
            fav.delete()
            return Response(
                {
                    'success': True,
                    'product_id': product.id,
                    'product_name': product.name,
                    'is_favorite': False,
                    'message': f'Товар «{product.name}» удален из избранного.'
                },
                status=status.HTTP_200_OK
            )
        else:
            Favorite.objects.create(user=request.user, product=product)
            return Response(
                {
                    'success': True,
                    'product_id': product.id,
                    'product_name': product.name,
                    'is_favorite': True,
                    'message': f'Товар «{product.name}» добавлен в избранное.'
                },
                status=status.HTTP_200_OK
            )
