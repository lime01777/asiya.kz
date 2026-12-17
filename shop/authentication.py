from rest_framework.authentication import SessionAuthentication


class CsrfExemptSessionAuthentication(SessionAuthentication):
    """
    SessionAuthentication без принудительной проверки CSRF-токена.
    Используется для взаимодействия с decoupled SPA фронтендом (Next.js),
    предотвращая ошибку "CSRF Failed: CSRF cookie not set" (403 Forbidden).
    """
    def enforce_csrf(self, request):
        return  # Не вызываем исключение CSRF
