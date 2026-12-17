"""
URL configuration for asiya_backend project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from django.http import HttpResponse
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularSwaggerView,
    SpectacularRedocView,
)

def home_view(request):
    html = """<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="utf-8">
    <title>Сеть супермаркетов «Азия» (asiya.kz) — Сервер API</title>
    <style>
        body { font-family: system-ui, -apple-system, sans-serif; background: #0f172a; color: #f8fafc; margin: 0; display: flex; align-items: center; justify-content: center; min-height: 100vh; }
        .card { background: #1e293b; border: 1px solid #334155; border-radius: 20px; padding: 40px; max-width: 540px; text-align: center; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5); }
        .logo { width: 64px; height: 64px; background: linear-gradient(135deg, #059669, #10b981); border-radius: 16px; display: inline-flex; align-items: center; justify-content: center; font-size: 32px; font-weight: 900; color: white; margin-bottom: 20px; }
        h1 { margin: 0 0 10px; font-size: 24px; font-weight: 800; }
        p { color: #94a3b8; font-size: 14px; margin-bottom: 30px; line-height: 1.5; }
        .links { display: flex; flex-direction: column; gap: 12px; }
        .btn { display: flex; align-items: center; justify-content: center; gap: 10px; padding: 14px 20px; border-radius: 12px; text-decoration: none; font-weight: 600; font-size: 15px; transition: all 0.2s; }
        .btn-primary { background: #059669; color: white; box-shadow: 0 4px 12px rgba(5,150,105,0.4); }
        .btn-primary:hover { background: #10b981; transform: translateY(-1px); }
        .btn-secondary { background: #334155; color: #e2e8f0; }
        .btn-secondary:hover { background: #475569; }
        .status { margin-top: 25px; font-size: 12px; color: #10b981; display: flex; align-items: center; justify-content: center; gap: 6px; }
        .dot { width: 8px; height: 8px; background: #10b981; border-radius: 50%; box-shadow: 0 0 8px #10b981; }
    </style>
</head>
<body>
    <div class="card">
        <div class="logo">А</div>
        <h1>Супермаркет «Азия»</h1>
        <p>Бэкенд Django REST Framework работает в штатном режиме.<br>Выберите нужный раздел для перехода:</p>
        <div class="links">
            <a href="http://localhost:3001" class="btn btn-primary">🌐 Открыть интернет-магазин (Next.js)</a>
            <a href="/api/docs/" class="btn btn-secondary">📘 Документация API (Swagger UI)</a>
            <a href="/admin/" class="btn btn-secondary">⚙️ Панель администратора (Django Admin)</a>
        </div>
        <div class="status">
            <span class="dot"></span> Сервер API активен: PostgreSQL + DRF (Костанай)
        </div>
    </div>
</body>
</html>"""
    return HttpResponse(html)

urlpatterns = [
    path('', home_view, name='home'),
    path('admin/', admin.site.urls),
    path('api/auth/', include('otp_auth.urls')),
    path('api/', include('shop.urls')),
    path('api/manager/', include('shop.manager_urls')),
    path('api/users/', include('users.urls')),
    path('api/favorites/', include('users.favorites_urls')),

    # OpenAPI схема и Swagger UI документация
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),
]
