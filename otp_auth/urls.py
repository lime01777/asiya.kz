from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    SendOTPView,
    VerifyOTPView,
    CurrentUserView,
)

urlpatterns = [
    # OTP Авторизация по номеру телефона
    path('send-code/', SendOTPView.as_view(), name='auth-send-code'),
    path('verify-code/', VerifyOTPView.as_view(), name='auth-verify-code'),
    path('verify/', VerifyOTPView.as_view(), name='auth-verify-alias'),  # Алиас для обратной совместимости

    # JWT обновление токена и текущий профиль
    path('refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('me/', CurrentUserView.as_view(), name='auth-current-user'),
]
