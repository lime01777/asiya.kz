# ==============================================================================
# Dockerfile для бэкенда Django (asiya_backend)
# ==============================================================================
FROM python:3.11-slim

# Отключаем буферизацию вывода и создание .pyc файлов
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

# Установка системных пакетов для компиляции и работы с PostgreSQL / Pillow
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    libpq-dev \
    libjpeg-dev \
    zlib1g-dev \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Копируем и устанавливаем Python зависимости
COPY requirements.txt /app/
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# Копируем исходный код Django проекта
COPY manage.py /app/
COPY asiya_backend/ /app/asiya_backend/
COPY shop/ /app/shop/
COPY users/ /app/users/
COPY otp_auth/ /app/otp_auth/
COPY asiya_backend/entrypoint.sh /app/entrypoint.sh

# Назначаем права на исполнение entrypoint скрипта
RUN chmod +x /app/entrypoint.sh

# Создаем папки для статических и медиа файлов
RUN mkdir -p /app/staticfiles /app/media

EXPOSE 8000

ENTRYPOINT ["/app/entrypoint.sh"]
CMD ["gunicorn", "asiya_backend.wsgi:application", "--bind", "0.0.0.0:8000", "--workers", "3", "--timeout", "120"]
